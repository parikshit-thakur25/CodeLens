import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.mjs'

let pyodide = null

async function init() {
  if (pyodide) return pyodide
  pyodide = await loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/',
  })
  self.postMessage({ type: 'ready' })
  return pyodide
}

self.onmessage = async (e) => {
  const { type, code, stdin = '' } = e.data || {}
  if (type === 'init') {
    try {
      await init()
    } catch (err) {
      self.postMessage({ type: 'init_error', error: String(err) })
    }
    return
  }

  if (type === 'run') {
    const start = performance.now()
    try {
      const py = await init()
      py.globals.set('_cl_code', code)
      py.globals.set('_cl_stdin', stdin)
      const resJson = await py.runPythonAsync(`
import sys, io, json, traceback
_out = io.StringIO()
_err = io.StringIO()
_old_out, _old_err, _old_in = sys.stdout, sys.stderr, sys.stdin
sys.stdout = _out
sys.stderr = _err
sys.stdin = io.StringIO(_cl_stdin)
_exit_code = 0
try:
    exec(compile(_cl_code, "main.py", "exec"), {"__name__": "__main__"})
except SystemExit as _se:
    _exit_code = int(_se.code) if isinstance(_se.code, int) else 0
except Exception:
    traceback.print_exc(file=_err)
    _exit_code = 1
finally:
    sys.stdout, sys.stderr, sys.stdin = _old_out, _old_err, _old_in
json.dumps({"stdout": _out.getvalue(), "stderr": _err.getvalue(), "exit_code": _exit_code})
      `)
      const parsed = JSON.parse(resJson)
      const elapsed = Math.max(1, Math.round(performance.now() - start))
      self.postMessage({
        type: 'result',
        success: parsed.exit_code === 0,
        stdout: parsed.stdout || '',
        stderr: parsed.stderr || '',
        exit_code: String(parsed.exit_code),
        execution_time_ms: elapsed,
      })
    } catch (err) {
      const elapsed = Math.max(1, Math.round(performance.now() - start))
      self.postMessage({
        type: 'result',
        success: false,
        stdout: '',
        stderr: String(err),
        exit_code: '1',
        execution_time_ms: elapsed,
      })
    }
  }
}
