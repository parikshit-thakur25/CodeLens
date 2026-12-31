<div align="center">

<img src="assets/codelens-logo.svg" alt="CodeLens Logo" width="56" height="56" />

# CodeLens Studio

### An online code editor for students: turn Python, C, C++ & Java into interactive flowcharts, run with zero setup, and analyze Big-O complexity.

[**Launch Live Studio**](https://codelens.parikshit07.tech) • [**Backend API Docs**](https://codelens-ijv2.onrender.com/docs) • [**Portfolio**](https://parikshit07.tech)

<br/>

[![Status](https://img.shields.io/badge/Status-In_Progress-10b981?style=flat-square)](https://codelens.parikshit07.tech)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![C / C++](https://img.shields.io/badge/C%20%2F%20C%2B%2B-GCC%2013-00599C?style=flat-square&logo=c%2B%2B&logoColor=white)](https://gcc.gnu.org)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=flat-square&logo=openjdk&logoColor=white)](https://openjdk.org)
[![Flowchart](https://img.shields.io/badge/Flowchart-Living%20Graph-blue?style=flat-square)](https://codelens.parikshit07.tech)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React%2019-Vite-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

<br/>

<p align="center">
  <img src="assets/codelens-preview.png" alt="CodeLens Studio Landing Page Preview" width="100%" style="border-radius: 10px;" />
</p>

> **Work in Progress:** Actively working on CodeLens — the redesigned landing page (cream `#fdfbd8` light mode, dark mode, assembling flowchart preview) is live at [codelens.parikshit07.tech](https://codelens.parikshit07.tech), while the new **Studio** workbench is currently being rebuilt (`StudioComingSoon`).

</div>

---

## 💡 Why I Built This

Hey! I'm Parikshit, a CSE student (AI & Data Science) at Graphic Era (Deemed to be University).

While learning programming and practicing DSA problems for placements, two things always felt missing from standard online compilers:
1. **Understanding Execution Flow**: Code is written as linear text, but loops, conditional branches, and function calls branch in two dimensions. Students often struggle to visualize which branch took place and how many times a loop ran.
2. **Algorithmic Complexity**: Most compilers only return execution time in milliseconds—a noisy number that spikes on server load and doesn't reveal whether an algorithm is actually $O(n)$ or $O(n^2)$.

I built **CodeLens Studio** to solve both problems in one free, zero-setup browser environment:
- **Automatic Flowchart Generation**: Every program generates an interactive flowchart beside the code with real-time path highlighting and execution hit counters.
- **Static Big-O Complexity Detection**: AST parsers and Tree-Sitter grammars inspect code structure to detect nested loops, geometric steppers, and recursion depth without executing untrusted code.
- **Interactive Standard Input (STDIN)**: Dedicated input drawer supporting multi-line streams for competitive programming (`cin`, `scanf`, `input()`, `Scanner`).

---

## ✨ Features & Architecture

- **Living Flowchart Graph (Right-Side Live Panel)**: Scope-aware flowchart beside the editor that expands `for` loops (init → condition diamond → body → step → loop-back), `while`/`if` branches (`Yes`/`No`), and I/O parallelograms—with **trackpad pinch-to-zoom** and a 1-click **Fit** control.
- **Interactive PTY Terminal**: Real-time WebSocket terminal for **Python 3.12**, **C (GCC 13)**, **C++ 20**, and **Java 21** with **Run / Stop**, optional pre-filled **Input**, CLI **Arguments**, and **End input (`Ctrl+D`)**.
- **Static Big-O Engine**: Calculates Time and Space complexity ($O(1)$, $O(\log n)$, $O(n)$, $O(n \log n)$, $O(n^2)$) and highlights exact loop bottlenecks in the **Diagnostics** panel.
- **Monaco Editor (VS Code Core)**: Full syntax highlighting, auto-closing brackets, Command Palette (`Cmd P` / `Ctrl+P`), and keyboard shortcuts (`Cmd Enter` / `Ctrl+Enter` to Run, `Shift+Cmd+Enter` / `Ctrl+Shift+Enter` to Analyze).
- **AMOLED Monochrome & Light Themes**: Pure `#000000` AMOLED Dark and crisp `#ffffff` Light studio modes, plus 7 switchable accent palettes (*Monochrome AMOLED, Amethyst Mesh, Indigo Pro, Obsidian Jet, Emerald Matrix, Synthwave Rose, Amber Glow*) via `Cmd P` / `Ctrl+P`.
- **Private & Local**: Code and snippets are saved directly in local storage. Zero logins required.

---

## 🧠 How the Complexity & Flowchart Engines Work

### 1. Structural Syntax Analysis (Tree-Sitter & Python AST)
Rather than timing volatile millisecond execution benchmarks, the compiler inspects syntax trees:
- **$O(1)$ Constant Time**: Direct arithmetic, variable assignments, and fixed-range iterations.
- **$O(\log n)$ Logarithmic Time**: Halving/doubling loop steppers (Binary Search: `mid = (low + high) // 2`, `low = mid + 1`, `n /= 2`).
- **$O(n)$ Linear Time**: Single-pass loops over input arrays, vectors, or strings.
- **$O(n \log n)$ Linearithmic Time**: Divide-and-conquer merges and nested logarithmic iterations.
- **$O(n^2)$ Polynomial Time**: Nested loops (Bubble Sort, 2D matrix traversal).
- **Space Complexity**: Inspects auxiliary data structures (dynamic arrays, vectors, hash tables) and recursion stack frames.

### 2. Living Flowchart Generation
- Programs are parsed into control flow blocks.
- Each block maps directly to its corresponding code line numbers.
- Stepping through execution highlights the active line, increments box hit counters, and colors solid taken paths vs dashed untaken branches.

---

## 🛠️ Tools & Technologies

<div align="center">

| Category | Tool / Technology | Role & Integration |
|:---|:---|:---|
| **Frontend Core** | <img src="https://skillicons.dev/icons?i=react" width="28" valign="middle"/> **React 19** | Concurrent UI state, reactive live code binding & component orchestration |
| **Build Tool** | <img src="https://skillicons.dev/icons?i=vite" width="28" valign="middle"/> **Vite** | Blazing-fast Hot Module Replacement (HMR) & optimized production bundling |
| **Code Editor** | <img src="https://skillicons.dev/icons?i=vscode" width="28" valign="middle"/> **Monaco Editor** | Industrial-grade VS Code editor core with pure pitch-black (`#000000`) & crisp white themes |
| **Flowchart Engine** | <img src="https://skillicons.dev/icons?i=svg" width="28" valign="middle"/> **Living SVG Engine** | Real-time vector graph renderer mapping loops into preparation hexagons, exit junctions & diamonds |
| **Styling** | <img src="https://skillicons.dev/icons?i=tailwind" width="28" valign="middle"/> **Tailwind CSS** | Custom high-contrast dark/light mode, responsive drawers, and utility design tokens |
| **Backend API** | <img src="https://skillicons.dev/icons?i=fastapi" width="28" valign="middle"/> **FastAPI** | High-throughput asynchronous REST server with Pydantic type validation & auto OpenAPI docs |
| **Web Server** | <img src="https://skillicons.dev/icons?i=python" width="28" valign="middle"/> **Uvicorn** | ASGI server handling concurrent execution requests and standard I/O streaming |
| **AST Parser** | <img src="https://skillicons.dev/icons?i=py" width="28" valign="middle"/> **Python `ast`** | Lexical tree analysis for algorithmic depth detection without executing untrusted code |
| **Grammar Engine** | <img src="https://skillicons.dev/icons?i=c" width="28" valign="middle"/> **Tree-Sitter** | Incremental concrete syntax tree parsing for C, C++, and Java syntax graphs |
| **C / C++ Compiler** | <img src="https://skillicons.dev/icons?i=cpp" width="28" valign="middle"/> **GCC 13.2 / G++ 20** | Native GNU toolchain for sub-second compilation and execution |
| **Java Runtime** | <img src="https://skillicons.dev/icons?i=java" width="28" valign="middle"/> **OpenJDK 21 (LTS)** | Production Java virtual machine supporting modern JDK features |
| **Cloud Execution** | <img src="https://skillicons.dev/icons?i=linux" width="28" valign="middle"/> **Sandbox Runner** | Multi-tier execution sandbox (Native Subprocess + Judge0 CE fallback) with 5s hard timeout |
| **Version Control** | <img src="https://skillicons.dev/icons?i=git" width="28" valign="middle"/> **Git & GitHub** | Distributed source control, automated verification suites & release tags |

</div>

<br/>

---

## 🚀 Running Locally

### 1. Backend

```bash
git clone https://github.com/parikshit-thakur25/CodeLens.git
cd CodeLens

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies & run test suite
pip install -r requirements.txt
python tests/test_suite.py

# Start API server
uvicorn app.main:app --reload
```
The API will be live at `http://localhost:8000` (docs at `http://localhost:8000/docs`).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🧪 Testing

CodeLens includes a verification test suite that validates execution, timeouts, and Big-O accuracy across all languages:

```bash
python tests/test_suite.py
```
*(All 9/9 verification tests pass)*

---

## 👨‍💻 Author

**Parikshit Thakur**  
B.Tech CSE (AI & Data Science) • Graphic Era (Deemed to be University)  
- Website: [parikshit07.tech](https://parikshit07.tech)  
- GitHub: [@parikshit-thakur25](https://github.com/parikshit-thakur25)  
- LinkedIn: [Parikshit Thakur](https://www.linkedin.com/in/parikshit-thakur-1a098a2a3)  
- Email: work.parikshit07@gmail.com
