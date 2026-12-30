from fastapi import FastAPI, HTTPException, Depends, Header, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional, List, Literal
import ast
import json
import os
import re
import secrets
import time
import urllib.parse
import urllib.request

from app.sms import dispatch_sms_otp

from app.analyzer import analyze_python_detailed
from app.analyzer_multilang import analyze_code_multilang_detailed
from app.runner import execute_code, execute_interactive_ws
from app.database import engine, SessionLocal, Base
from app.models import Analysis, User, UserFile
from app.auth import hash_password, verify_password, create_token, decode_token

# Automatically create all tables (analyses, users, user_files)
try:
    Base.metadata.create_all(bind=engine)
except Exception as db_init_err:
    print(f"Warning: database table creation skipped on startup: {db_init_err}")

# Safe column addition for existing PostgreSQL tables
try:
    with engine.connect() as conn:
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(30);"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(255);"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(20) DEFAULT 'local';"))
        conn.execute(text("ALTER TABLE analyses ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id);"))
        conn.commit()
except Exception:
    pass

app = FastAPI(title="CodeLens Studio API", version="2.0.0")

# Allowed origins for CORS (Local dev, Vercel deployments, custom domain)
allowed_origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
    "https://parikshit07.tech",
    "https://www.parikshit07.tech",
    "https://codelens.parikshit07.tech",
]

env_origins = os.getenv("ALLOWED_ORIGINS")
if env_origins:
    allowed_origins.extend([o.strip() for o in env_origins.split(",") if o.strip()])

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^https://([a-z0-9-]+\.)?parikshit07\.tech$",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    if request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response


# --- Lightweight Sliding-Window Rate Limiter ---
_RATE_BUCKETS: dict = {}
_ACTIVE_WS_RUNNERS = 0
_MAX_WS_RUNNERS = 20


def _client_ip(request: Request) -> str:
    xff = request.headers.get("x-forwarded-for")
    if xff:
        return xff.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _check_rate_limit(key: str, max_requests: int, window_seconds: int):
    now = time.time()
    cutoff = now - window_seconds
    bucket = [t for t in _RATE_BUCKETS.get(key, []) if t > cutoff]
    if len(bucket) >= max_requests:
        raise HTTPException(status_code=429, detail="Too many requests. Please slow down and try again.")
    bucket.append(now)
    _RATE_BUCKETS[key] = bucket
    if len(_RATE_BUCKETS) > 5000:
        stale = [k for k, v in _RATE_BUCKETS.items() if not v or v[-1] <= cutoff]
        for k in stale[:1000]:
            _RATE_BUCKETS.pop(k, None)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user_optional(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)) -> Optional[User]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.split(" ")[1]
    payload = decode_token(token)
    if not payload:
        return None
    return db.query(User).filter(User.id == payload.get("uid")).first()


def get_current_user(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)) -> User:
    user = get_current_user_optional(authorization, db)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required or token expired")
    return user


# --- Health & Info Endpoints ---

@app.get("/")
def read_root():
    return {"message": "CodeLens Studio backend is running", "version": "2.0.0"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/about")
def about():
    return {"project": "CodeLens Studio", "purpose": "Online multi-language compiler & algorithmic complexity diagnostics"}


# --- Auth Models & Routes ---

PHONE_OTP_STORE = {}


class UserRegister(BaseModel):
    username: str = Field(..., min_length=3, max_length=30, pattern=r"^[a-zA-Z0-9_]+$")
    email: str = Field(..., min_length=5, max_length=100, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(..., min_length=6, max_length=100)


class UserLogin(BaseModel):
    username: str
    password: str


class GoogleAuthRequest(BaseModel):
    credential: Optional[str] = None
    email: Optional[str] = None
    name: Optional[str] = None
    avatar: Optional[str] = None
    password: Optional[str] = None


class PhoneSendOtpRequest(BaseModel):
    phone: str = Field(..., min_length=8, max_length=20)


class PhoneVerifyOtpRequest(BaseModel):
    phone: str = Field(..., min_length=8, max_length=20)
    otp: str = Field(..., min_length=4, max_length=10)
    password: Optional[str] = None


class SetPasswordRequest(BaseModel):
    password: str = Field(..., min_length=6, max_length=100)


@app.post("/auth/register")
def register_user(data: UserRegister, request: Request, db: Session = Depends(get_db)):
    _check_rate_limit(f"register:{_client_ip(request)}", max_requests=10, window_seconds=60)
    clean_username = data.username.strip().lower()
    clean_email = data.email.strip().lower()

    existing = db.query(User).filter((User.username == clean_username) | (User.email == clean_email)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username or email is already registered")

    user = User(
        username=clean_username,
        email=clean_email,
        auth_provider="local",
        password_hash=hash_password(data.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_token(user.id, user.username)
    return {
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
        },
    }


@app.post("/auth/login")
def login_user(data: UserLogin, request: Request, db: Session = Depends(get_db)):
    _check_rate_limit(f"login:{_client_ip(request)}", max_requests=15, window_seconds=60)
    clean_identifier = data.username.strip().lower()
    user = db.query(User).filter(
        (User.username == clean_identifier) | (User.email == clean_identifier) | (User.phone == clean_identifier)
    ).first()

    if not user or not user.password_hash or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Invalid username or password")

    token = create_token(user.id, user.username)
    return {
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "avatar": user.avatar_url,
        },
    }


@app.post("/auth/google")
def google_auth(data: GoogleAuthRequest, request: Request, db: Session = Depends(get_db)):
    _check_rate_limit(f"google:{_client_ip(request)}", max_requests=15, window_seconds=60)
    if not data.credential:
        raise HTTPException(status_code=400, detail="Verified Google ID token credential is required")

    try:
        token_url = f"https://oauth2.googleapis.com/tokeninfo?id_token={urllib.parse.quote(data.credential, safe='')}"
        with urllib.request.urlopen(urllib.request.Request(token_url, headers={"User-Agent": "CodeLens/2.0"}), timeout=5) as resp:
            decoded = json.loads(resp.read().decode("utf-8"))
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired Google ID token")

    expected_aud = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    if expected_aud and decoded.get("aud") != expected_aud:
        raise HTTPException(status_code=401, detail="Google token audience mismatch")
    if decoded.get("iss") not in ("accounts.google.com", "https://accounts.google.com"):
        raise HTTPException(status_code=401, detail="Invalid Google token issuer")
    if str(decoded.get("email_verified", "")).lower() != "true":
        raise HTTPException(status_code=401, detail="Google email is not verified")

    email = decoded.get("email")
    name = decoded.get("name") or data.name
    avatar = decoded.get("picture") or data.avatar

    if not email:
        raise HTTPException(status_code=400, detail="Google authentication failed to provide email")

    clean_email = email.strip().lower()
    user = db.query(User).filter(User.email == clean_email).first()

    if not user:
        # Generate clean unique username
        base_un = re.sub(r"[^a-zA-Z0-9_]", "", (name or clean_email.split("@")[0])).lower()[:20]
        if len(base_un) < 3:
            base_un = "user_g"
        un = base_un
        count = 1
        while db.query(User).filter(User.username == un).first():
            un = f"{base_un}_{count}"
            count += 1

        pwd_hash = hash_password(data.password.strip()) if data.password and len(data.password.strip()) >= 4 else hash_password(secrets.token_hex(16))
        user = User(
            username=un,
            email=clean_email,
            avatar_url=avatar,
            auth_provider="google",
            password_hash=pwd_hash,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        if data.password and len(data.password.strip()) >= 4:
            if user.password_hash and user.auth_provider != "google":
                if not verify_password(data.password.strip(), user.password_hash):
                    raise HTTPException(status_code=400, detail="Invalid password for this existing account")
            else:
                user.password_hash = hash_password(data.password.strip())
                db.commit()

        if avatar and not user.avatar_url:
            user.avatar_url = avatar
            db.commit()

    token = create_token(user.id, user.username)
    return {
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "avatar": user.avatar_url,
        },
    }


@app.post("/auth/phone/send-otp")
def send_phone_otp(data: PhoneSendOtpRequest, request: Request):
    _check_rate_limit(f"otp_send:{_client_ip(request)}", max_requests=5, window_seconds=300)
    clean_phone = re.sub(r"[^\d+]", "", data.phone.strip())
    if len(clean_phone) < 8:
        raise HTTPException(status_code=400, detail="Please enter a valid mobile number with country code")

    # Purge expired OTP entries before adding a new one
    now = time.time()
    for k in [p for p, v in PHONE_OTP_STORE.items() if v.get("exp", 0) < now]:
        PHONE_OTP_STORE.pop(k, None)

    # Generate cryptographically secure random 6-digit OTP
    otp = f"{secrets.randbelow(900000) + 100000}"
    PHONE_OTP_STORE[clean_phone] = {
        "otp": otp,
        "exp": now + 600,
        "attempts": 0,
    }

    # Dispatch carrier SMS via Fast2SMS (India) or Twilio (Global)
    sms_res = dispatch_sms_otp(clean_phone, otp)

    if sms_res.get("delivered"):
        msg = f"Verification code sent to {clean_phone}"
    else:
        # Fallback message for development / testing
        msg = f"OTP generated for {clean_phone}."

    return {
        "success": True,
        "message": msg,
        "sms_delivered": sms_res.get("delivered", False),
    }


@app.post("/auth/phone/verify-otp")
def verify_phone_otp(data: PhoneVerifyOtpRequest, request: Request, db: Session = Depends(get_db)):
    _check_rate_limit(f"otp_verify:{_client_ip(request)}", max_requests=10, window_seconds=300)
    clean_phone = re.sub(r"[^\d+]", "", data.phone.strip())
    submitted_otp = data.otp.strip()

    stored = PHONE_OTP_STORE.get(clean_phone)
    if not stored or stored["exp"] < time.time():
        PHONE_OTP_STORE.pop(clean_phone, None)
        raise HTTPException(status_code=400, detail="Invalid or expired verification code")

    if stored["otp"] != submitted_otp:
        stored["attempts"] = stored.get("attempts", 0) + 1
        if stored["attempts"] >= 5:
            PHONE_OTP_STORE.pop(clean_phone, None)
            raise HTTPException(status_code=429, detail="Too many failed OTP attempts. Request a new code.")
        raise HTTPException(status_code=400, detail="Invalid or expired verification code")

    # Delete OTP after successful verification
    del PHONE_OTP_STORE[clean_phone]

    user = db.query(User).filter(User.phone == clean_phone).first()
    has_pwd = data.password and len(data.password.strip()) >= 6
    pwd_hash = hash_password(data.password.strip()) if has_pwd else hash_password(secrets.token_hex(16))

    if not user:
        suffix = clean_phone[-4:] if len(clean_phone) >= 4 else "dev"
        base_un = f"user_{suffix}"
        un = base_un
        count = 1
        while db.query(User).filter(User.username == un).first():
            un = f"{base_un}_{count}"
            count += 1

        user = User(
            username=un,
            phone=clean_phone,
            email=f"{clean_phone.replace('+', '')}@phone.codelens",
            auth_provider="phone",
            password_hash=pwd_hash,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        if has_pwd:
            user.password_hash = pwd_hash
            db.commit()

    token = create_token(user.id, user.username)
    return {
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "phone": user.phone,
            "email": user.email,
            "avatar": user.avatar_url,
        },
    }


@app.post("/auth/set-password")
def set_user_password(data: SetPasswordRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    user.password_hash = hash_password(data.password)
    db.commit()
    return {"success": True, "message": "Account password set successfully"}


@app.get("/auth/me")
def get_user_me(user: User = Depends(get_current_user)):
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "phone": user.phone,
        "avatar": user.avatar_url,
    }


# --- File Management Models & Routes ---

class FileCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    language: Literal["python", "c", "cpp", "java"]
    code: str = Field(..., max_length=100000)


class FileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    code: Optional[str] = Field(None, max_length=100000)


@app.get("/files")
def list_user_files(
    language: Optional[str] = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(UserFile).filter(UserFile.user_id == user.id)
    if language:
        query = query.filter(UserFile.language == language.lower())
    files = query.order_by(UserFile.updated_at.desc()).all()
    return [
        {
            "id": f.id,
            "name": f.name,
            "language": f.language,
            "code": f.code,
            "created_at": f.created_at,
            "updated_at": f.updated_at,
        }
        for f in files
    ]


@app.post("/files")
def create_user_file(
    file_data: FileCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user_file = UserFile(
        user_id=user.id,
        name=file_data.name.strip(),
        language=file_data.language.lower(),
        code=file_data.code,
    )
    db.add(user_file)
    db.commit()
    db.refresh(user_file)
    return {
        "id": user_file.id,
        "name": user_file.name,
        "language": user_file.language,
        "code": user_file.code,
        "created_at": user_file.created_at,
        "updated_at": user_file.updated_at,
    }


@app.put("/files/{file_id}")
def update_user_file(
    file_id: int,
    file_data: FileUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user_file = db.query(UserFile).filter(UserFile.id == file_id, UserFile.user_id == user.id).first()
    if not user_file:
        raise HTTPException(status_code=404, detail="File not found")

    if file_data.name is not None:
        user_file.name = file_data.name.strip()
    if file_data.code is not None:
        user_file.code = file_data.code

    db.commit()
    db.refresh(user_file)
    return {
        "id": user_file.id,
        "name": user_file.name,
        "language": user_file.language,
        "code": user_file.code,
        "updated_at": user_file.updated_at,
    }


@app.delete("/files/{file_id}")
def delete_user_file(
    file_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user_file = db.query(UserFile).filter(UserFile.id == file_id, UserFile.user_id == user.id).first()
    if not user_file:
        raise HTTPException(status_code=404, detail="File not found")

    db.delete(user_file)
    db.commit()
    return {"message": "File deleted successfully"}


# --- Code Analysis & Execution ---

class CodeSubmission(BaseModel):
    code: str = Field(..., max_length=100000)
    language: str = "python"


class RunSubmission(BaseModel):
    code: str = Field(..., max_length=100000)
    language: str = "python"
    stdin: str = Field("", max_length=65536)


@app.post("/analyze")
def analyze_code(
    submission: CodeSubmission,
    request: Request,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    _check_rate_limit(f"analyze:{_client_ip(request)}", max_requests=40, window_seconds=60)
    if not submission.code.strip():
        raise HTTPException(status_code=400, detail="Code cannot be empty")

    language = submission.language.lower()
    explanation = ""
    bottlenecks = []

    if language == "python":
        try:
            tree = ast.parse(submission.code)
            time_complexity, space_complexity, explanation, bottlenecks = analyze_python_detailed(
                submission.code, tree
            )
        except SyntaxError as e:
            raise HTTPException(status_code=400, detail=f"Python Syntax Error (Line {e.lineno}): {e.msg}")
    elif language in ("java", "cpp", "c++", "c"):
        lang_key = "java" if language == "java" else ("c" if language == "c" else "cpp")
        try:
            time_complexity, space_complexity, explanation, bottlenecks = analyze_code_multilang_detailed(
                submission.code, lang_key
            )
        except Exception:
            raise HTTPException(status_code=400, detail=f"Could not parse {language} code")
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported language: {language}")

    record_id = None
    try:
        record = Analysis(
            user_id=current_user.id if current_user else None,
            code=submission.code,
            time_complexity=time_complexity,
            space_complexity=space_complexity,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        record_id = record.id
    except Exception:
        db.rollback()

    return {
        "id": record_id,
        "received_code": submission.code,
        "length": len(submission.code),
        "estimated_time_complexity": time_complexity,
        "estimated_space_complexity": space_complexity,
        "explanation": explanation,
        "bottlenecks": bottlenecks,
    }


@app.post("/run")
def run_code_endpoint(submission: RunSubmission, request: Request):
    _check_rate_limit(f"run:{_client_ip(request)}", max_requests=30, window_seconds=60)
    if not submission.code.strip():
        raise HTTPException(status_code=400, detail="Code cannot be empty")

    language = submission.language.lower()
    if language in ("c", "cpp", "c++", "java", "python"):
        lang_key = "c" if language == "c" else ("cpp" if language in ("cpp", "c++") else language)
    else:
        raise HTTPException(status_code=400, detail=f"Language '{language}' execution is not supported")

    result = execute_code(
        code=submission.code,
        language=lang_key,
        stdin=submission.stdin,
    )
    return result


@app.websocket("/ws/terminal")
async def websocket_terminal_endpoint(websocket: WebSocket):
    global _ACTIVE_WS_RUNNERS
    client_ip = websocket.headers.get("x-forwarded-for", "").split(",")[0].strip() or (
        websocket.client.host if websocket.client else "unknown"
    )
    try:
        _check_rate_limit(f"ws:{client_ip}", max_requests=30, window_seconds=60)
    except HTTPException:
        await websocket.close(code=1008)
        return

    if _ACTIVE_WS_RUNNERS >= _MAX_WS_RUNNERS:
        await websocket.close(code=1013)
        return

    await websocket.accept()
    _ACTIVE_WS_RUNNERS += 1
    try:
        while True:
            init_msg = await websocket.receive_json()
            if init_msg.get("type") == "ping":
                await websocket.send_json({"type": "pong"})
                continue
            break

        if init_msg.get("type") != "start":
            await websocket.send_json({"type": "stderr", "data": "Invalid start message\n"})
            await websocket.close()
            return

        code = init_msg.get("code", "")
        language = str(init_msg.get("language", "python")).lower()
        stdin = init_msg.get("stdin", "")
        args = init_msg.get("args", "")

        if not isinstance(code, str) or not code.strip():
            await websocket.send_json({"type": "stderr", "data": "Code cannot be empty\n"})
            await websocket.send_json({"type": "exit", "code": 1, "execution_time_ms": 0})
            await websocket.close()
            return
        if len(code) > 100000 or (isinstance(stdin, str) and len(stdin) > 65536) or (isinstance(args, str) and len(args) > 512):
            await websocket.send_json({"type": "stderr", "data": "Payload exceeds maximum allowed size\n"})
            await websocket.send_json({"type": "exit", "code": 1, "execution_time_ms": 0})
            await websocket.close()
            return
        if language not in ("python", "c", "cpp", "c++", "java"):
            await websocket.send_json({"type": "stderr", "data": "Unsupported language\n"})
            await websocket.send_json({"type": "exit", "code": 1, "execution_time_ms": 0})
            await websocket.close()
            return

        await execute_interactive_ws(websocket, code, language, stdin=stdin, args=args)
    except WebSocketDisconnect:
        pass
    except Exception:
        try:
            await websocket.send_json({"type": "stderr", "data": "Terminal Error: execution interrupted.\n"})
            await websocket.send_json({"type": "exit", "code": 1, "execution_time_ms": 0})
        except Exception:
            pass
    finally:
        _ACTIVE_WS_RUNNERS = max(0, _ACTIVE_WS_RUNNERS - 1)
        try:
            await websocket.close()
        except Exception:
            pass


@app.get("/history")
def get_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    records = (
        db.query(Analysis)
        .filter(Analysis.user_id == user.id)
        .order_by(Analysis.created_at.desc())
        .all()
    )
    return records


@app.delete("/history")
def clear_all_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Analysis).filter(Analysis.user_id == user.id).delete()
    db.commit()
    return {"message": "All analysis history cleared"}


@app.delete("/history/{record_id}")
def delete_single_history(record_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.query(Analysis).filter(Analysis.id == record_id, Analysis.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="History record not found")
    db.delete(item)
    db.commit()
    return {"message": "History record deleted"}
