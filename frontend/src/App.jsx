import { useState, useEffect, useRef } from 'react'
import Editor from '@monaco-editor/react'
import LandingPage from './LandingPage'
import FlowchartPanel from './FlowchartPanel'

const LANGUAGES = [
  { value: 'cpp', label: 'C++', monaco: 'cpp', ext: 'p.cpp', version: 'GCC 13', badge: 'cpp' },
  { value: 'python', label: 'Python', monaco: 'python', ext: 'main.py', version: 'v3.12', badge: 'py' },
  { value: 'c', label: 'C', monaco: 'c', ext: 'main.c', version: 'GCC 13', badge: 'c' },
  { value: 'java', label: 'Java', monaco: 'java', ext: 'Main.java', version: 'v21', badge: 'java' },
]

const DEFAULT_CODE = {
  cpp: '',
  python: '',
  c: '',
  java: '',
}

const COMPLEXITY_SPECTRUM = [
  { label: 'O(1)', name: 'Constant' },
  { label: 'O(log n)', name: 'Logarithmic' },
  { label: 'O(n)', name: 'Linear' },
  { label: 'O(n log n)', name: 'Linearithmic' },
  { label: 'O(n²)', name: 'Quadratic' },
  { label: 'O(2^n)', name: 'Exponential' },
]

const rawApiUrl = import.meta.env.VITE_API_URL || 'https://codelens-ijv2.onrender.com'
const API_URL = rawApiUrl.replace(/\/+$/, '')

export default function App() {
  const [currentView, setCurrentView] = useState(() => {
    if (typeof window !== 'undefined' && (window.location.hash.includes('compiler') || window.location.hash.includes('studio'))) {
      return 'compiler'
    }
    return 'landing'
  })

  // Listen to browser hash changes for smooth back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      if (typeof window !== 'undefined') {
        if (window.location.hash.includes('compiler') || window.location.hash.includes('studio')) {
          setCurrentView('compiler')
        } else {
          setCurrentView('landing')
        }
      }
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Persistent file workspace with zero forced default template code
  const [files, setFiles] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('codelens:workspace_files')
        if (saved) {
          const parsed = JSON.parse(saved)
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed
          }
        }
      } catch (e) {
        console.error('Failed to load saved files:', e)
      }
    }
    return [
      { id: '1', name: 'p.cpp', language: 'cpp', ext: 'cpp', code: '' },
    ]
  })

  const [activeFileId, setActiveFileId] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedActive = localStorage.getItem('codelens:active_file_id')
        if (savedActive) return savedActive
      } catch (e) { }
    }
    return '1'
  })

  // Synchronize workspace files to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('codelens:workspace_files', JSON.stringify(files))
        localStorage.setItem('codelens:active_file_id', activeFileId)
      } catch (e) { }
    }
  }, [files, activeFileId])

  const activeFile = files.find((f) => f.id === activeFileId) || files[0] || { id: '1', name: 'p.cpp', language: 'cpp', ext: 'cpp', code: '' }
  const language = activeFile.language
  const code = activeFile.code || ''
  const currentFileName = activeFile.name

  const detectLanguageFromCode = (src) => {
    if (!src || src.trim().length < 8) return null
    if (/\bpublic\s+class\b|\bSystem\.out\.print/.test(src)) return 'java'
    if (/#include\s*<iostream>|using\s+namespace\s+std|\bstd::|\bcout\s*<<|\bcin\s*>>/.test(src)) return 'cpp'
    if (/#include\s*<stdio\.h>|\bprintf\s*\(|\bscanf\s*\(/.test(src) && !/\b(cout|cin|std::|class\s+\w+)\b/.test(src)) return 'c'
    if ((/^\s*def\s+\w+\s*\(/m.test(src) || /^\s*print\s*\(/m.test(src)) && !/[;{}]/.test(src)) return 'python'
    return null
  }

  const switchActiveLanguage = (newLang, silent = false) => {
    const extMap = { cpp: 'cpp', c: 'c', python: 'py', java: 'java' }
    const newExt = extMap[newLang] || 'txt'
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== activeFileId) return f
        const base = f.name.includes('.') ? f.name.slice(0, f.name.lastIndexOf('.')) : f.name
        const newName = newLang === 'java' ? 'Main.java' : `${base === 'Main' ? 'p' : base}.${newExt}`
        return { ...f, language: newLang, ext: newExt, name: newName }
      })
    )
    if (!silent) {
      const label = LANGUAGES.find((l) => l.value === newLang)?.label || newLang
      showToast(`Switched to ${label}`)
    }
  }

  const setCode = (newCode) => {
    const detected = detectLanguageFromCode(newCode)
    if (detected && detected !== language) {
      const extMap = { cpp: 'cpp', c: 'c', python: 'py', java: 'java' }
      const newExt = extMap[detected] || 'txt'
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id !== activeFileId) return f
          const base = f.name.includes('.') ? f.name.slice(0, f.name.lastIndexOf('.')) : f.name
          const newName = detected === 'java' ? 'Main.java' : `${base === 'Main' ? 'p' : base}.${newExt}`
          return { ...f, code: newCode, language: detected, ext: newExt, name: newName }
        })
      )
      const label = LANGUAGES.find((l) => l.value === detected)?.label || detected
      showToast(`Detected ${label} — switched to ${label}`)
      return
    }
    setFiles((prev) => prev.map((f) => (f.id === activeFileId ? { ...f, code: newCode } : f)))
  }

  // Left-Hand Flowchart Panel Toggle
  const [showFlowchartPanel, setShowFlowchartPanel] = useState(true)

  // Sidebar & Layout State
  const [showSidebar, setShowSidebar] = useState(true)
  const [activeActivityTab, setActiveActivityTab] = useState('files') // 'files', 'search', 'git', 'share'
  const [bottomTab, setBottomTab] = useState('output') // 'output', 'input', 'diagnostics'
  const [isBottomCollapsed, setIsBottomCollapsed] = useState(false)
  const [isBottomMaximized, setIsBottomMaximized] = useState(false)
  const [terminalHeight, setTerminalHeight] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = Number(localStorage.getItem('codelens:terminal_height'))
      if (saved >= 110 && saved <= 700) return saved
    }
    return 220
  })

  const handleTerminalResizeStart = (e) => {
    e.preventDefault()
    const startY = e.clientY
    const startH = terminalHeight
    document.body.style.cursor = 'ns-resize'
    const onMove = (ev) => {
      const delta = startY - ev.clientY
      const maxH = Math.floor(window.innerHeight * 0.72)
      const next = Math.min(maxH, Math.max(110, startH + delta))
      setTerminalHeight(next)
      setIsBottomCollapsed(false)
      setIsBottomMaximized(false)
    }
    const onUp = () => {
      document.body.style.cursor = ''
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try { localStorage.setItem('codelens:terminal_height', String(terminalHeight)) } catch (_) {}
    }
  }, [terminalHeight])

  // Execution & Terminal State
  const [terminalLogs, setTerminalLogs] = useState('')
  const [terminalInputVal, setTerminalInputVal] = useState('')
  const [isTerminalRunning, setIsTerminalRunning] = useState(false)
  const [awaitingInput, setAwaitingInput] = useState(false)
  const [wsStatusText, setWsStatusText] = useState('')
  const [wasStopped, setWasStopped] = useState(false)
  const [showPreInput, setShowPreInput] = useState(false)
  const [preInputText, setPreInputText] = useState('')
  const [showArgsInput, setShowArgsInput] = useState(false)
  const [cliArgs, setCliArgs] = useState('')
  const [running, setRunning] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [runResult, setRunResult] = useState(null)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [error, setError] = useState('')

  // Theme & Telemetry
  const STUDIO_PALETTES = {
    monochrome: { id: 'monochrome', name: 'Monochrome AMOLED', primary: '#27272a', accent: '#e4e4e7' },
    amethyst: { id: 'amethyst', name: 'Amethyst Mesh', primary: '#9333ea', accent: '#a855f7' },
    indigo: { id: 'indigo', name: 'Indigo Pro', primary: '#4f46e5', accent: '#6366f1' },
    obsidian: { id: 'obsidian', name: 'Obsidian Jet', primary: '#475569', accent: '#94a3b8' },
    emerald: { id: 'emerald', name: 'Emerald Matrix', primary: '#059669', accent: '#10b981' },
    rose: { id: 'rose', name: 'Synthwave Rose', primary: '#e11d48', accent: '#f43f5e' },
    amber: { id: 'amber', name: 'Amber Glow', primary: '#d97706', accent: '#f59e0b' },
  }
  const [studioPaletteId, setStudioPaletteId] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('codelens:studio_palette') || 'monochrome'
    }
    return 'monochrome'
  })
  const activePalette = STUDIO_PALETTES[studioPaletteId] || STUDIO_PALETTES.amethyst
  const selectStudioPalette = (id) => {
    setStudioPaletteId(id)
    if (typeof window !== 'undefined') {
      localStorage.setItem('codelens:studio_palette', id)
    }
    showToast(`Color theme: ${(STUDIO_PALETTES[id] || STUDIO_PALETTES.amethyst).name}`)
  }

  const [isLight, setIsLight] = useState(false)
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 })
  const [toast, setToast] = useState('')

  // Modals & Popups
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [paletteQuery, setPaletteQuery] = useState('')
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)
  const [showShortcutsModal, setShowShortcutsModal] = useState(false)
  const [showAboutModal, setShowAboutModal] = useState(false)

  const wsRef = useRef(null)
  const terminalBottomRef = useRef(null)
  const terminalInputRef = useRef(null)
  const editorRef = useRef(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2400)
  }

  // Auto-scroll terminal
  useEffect(() => {
    terminalBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [terminalLogs, isTerminalRunning])

  const handleSelectFile = (file) => {
    setActiveFileId(file.id)
  }

  const handleCreateNewFile = () => {
    const name = prompt('Enter file name (e.g. test.cpp, app.py):', 'code.cpp')
    if (!name) return
    const ext = name.split('.').pop().toLowerCase()
    let lang = 'python'
    if (ext === 'cpp' || ext === 'cc') lang = 'cpp'
    else if (ext === 'c') lang = 'c'
    else if (ext === 'java') lang = 'java'

    const newFile = {
      id: String(Date.now()),
      name,
      language: lang,
      ext,
      code: '', // Blank code - zero forced template code
    }
    setFiles((prev) => [...prev, newFile])
    setActiveFileId(newFile.id)
    showToast(`Created ${name}`)
  }

  const handleCloseFile = (id, e) => {
    if (e) e.stopPropagation()
    const remaining = files.filter((f) => f.id !== id)
    if (remaining.length === 0) {
      // User closed all files - reset to a single clean blank file
      const resetFile = { id: String(Date.now()), name: 'p.cpp', language: 'cpp', ext: 'cpp', code: '' }
      setFiles([resetFile])
      setActiveFileId(resetFile.id)
      showToast('Workspace reset with clean blank file')
      return
    }
    setFiles(remaining)
    if (activeFileId === id) {
      setActiveFileId(remaining[0].id)
    }
  }

  // Pre-warm backend immediately on load and keep warm every 4 min so Run is instant
  useEffect(() => {
    fetch(`${API_URL}/health`).catch(() => { })
    const timer = setInterval(() => {
      fetch(`${API_URL}/health`).catch(() => { })
    }, 240000)
    return () => clearInterval(timer)
  }, [])

  const codeDemandsInput = (src) => {
    if (!src) return false
    return /\b(input|scanf|gets|fgets|getline|getchar|cin|Scanner|BufferedReader|readLine)\b/.test(src)
  }

  // Run Execution
  const handleRun = () => {
    setError('')
    setBottomTab('output')
    setIsBottomCollapsed(false)
    setRunning(true)
    setIsTerminalRunning(true)
    setAwaitingInput(false)
    setWasStopped(false)
    setWsStatusText('Connecting to runner...')
    setTerminalInputVal('')
    setTerminalLogs('')
    setRunResult(null)

    if (wsRef.current) {
      try {
        wsRef.current.onopen = null
        wsRef.current.onmessage = null
        wsRef.current.onerror = null
        wsRef.current.onclose = null
        wsRef.current.close()
      } catch (_) { }
      wsRef.current = null
    }

    const rawWsUrl = API_URL.replace(/^http/, 'ws')
    let ws = null
    try {
      ws = new WebSocket(`${rawWsUrl}/ws/terminal`)
      wsRef.current = ws
    } catch (_) {
      executeHttpFallback()
      return
    }

    let isConnected = false
    let fallbackStarted = false
    let inputRevealTimer = null

    const wakeTimer = setTimeout(() => {
      if (wsRef.current !== ws) return
      if (!isConnected && !fallbackStarted) {
        setWsStatusText('Waking up runner (cold start can take up to 50s)...')
      }
    }, 5000)

    const fallbackTimer = setTimeout(() => {
      if (wsRef.current !== ws) return
      if (!isConnected && !fallbackStarted) {
        fallbackStarted = true
        try { ws.close() } catch (_) { }
        executeHttpFallback()
      }
    }, 30000)

    ws.onopen = () => {
      if (wsRef.current !== ws) return
      isConnected = true
      clearTimeout(wakeTimer)
      clearTimeout(fallbackTimer)
      setWsStatusText('Compiling & running...')
      ws.send(JSON.stringify({ type: 'start', code, language, stdin: preInputText, args: cliArgs }))
      if (codeDemandsInput(code)) {
        inputRevealTimer = setTimeout(() => {
          if (wsRef.current === ws) setAwaitingInput(true)
        }, 1200)
      }
    }

    ws.onmessage = (event) => {
      if (wsRef.current !== ws) return
      if (inputRevealTimer) {
        clearTimeout(inputRevealTimer)
        inputRevealTimer = null
      }
      if (codeDemandsInput(code)) {
        setAwaitingInput(true)
      }
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === 'stdout' || msg.type === 'stderr') {
          setWsStatusText('')
          setTerminalLogs((prev) => prev + msg.data)
        } else if (msg.type === 'exit') {
          setWsStatusText('')
          setIsTerminalRunning(false)
          setAwaitingInput(false)
          setRunning(false)
          setRunResult({
            success: msg.code === 0,
            exit_code: String(msg.code),
            execution_time_ms: msg.execution_time_ms,
          })
          try { ws.close() } catch (_) { }
        }
      } catch (_) {
        setWsStatusText('')
        setTerminalLogs((prev) => prev + event.data)
      }
    }

    ws.onerror = () => {
      if (wsRef.current !== ws) return
      clearTimeout(wakeTimer)
      clearTimeout(fallbackTimer)
      if (inputRevealTimer) clearTimeout(inputRevealTimer)
      if (!isConnected && !fallbackStarted) {
        fallbackStarted = true
        executeHttpFallback()
      }
    }

    ws.onclose = () => {
      clearTimeout(wakeTimer)
      clearTimeout(fallbackTimer)
      if (inputRevealTimer) clearTimeout(inputRevealTimer)
      if (wsRef.current !== ws) return
      if (!fallbackStarted) {
        setWsStatusText('')
        setIsTerminalRunning(false)
        setAwaitingInput(false)
        setRunning(false)
      }
    }
  }

  const executeHttpFallback = async () => {
    setRunning(true)
    setIsTerminalRunning(false)
    setAwaitingInput(false)
    setWsStatusText('Running via fallback...')
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000)
    try {
      const response = await fetch(`${API_URL}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, stdin: preInputText }),
        signal: controller.signal,
      })
      const data = await response.json()
      if (!response.ok) {
        setTerminalLogs(data.detail || 'Execution failed')
      } else {
        let out = data.stdout || ''
        if (data.stderr) out += (out ? '\n' : '') + data.stderr
        setTerminalLogs(out)
        setRunResult(data)
      }
    } catch (_) {
      setTerminalLogs('Could not connect to execution backend. Render may be waking up or redeploying — please try again in a few seconds.')
    } finally {
      clearTimeout(timeoutId)
      setWsStatusText('')
      setRunning(false)
    }
  }

  const handleTerminalInputSubmit = (e) => {
    e?.preventDefault()
    if (!isTerminalRunning || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      return
    }
    const val = terminalInputVal
    setTerminalLogs((prev) => prev + (val ? val : '') + '\n')
    wsRef.current.send(JSON.stringify({ type: 'stdin', data: val + '\n' }))
    setTerminalInputVal('')
  }

  useEffect(() => {
    terminalBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    if (isTerminalRunning && awaitingInput) {
      terminalInputRef.current?.focus()
    }
  }, [terminalLogs, isTerminalRunning, awaitingInput])

  const handleTerminalEof = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'eof' }))
    }
    setAwaitingInput(false)
  }

  const handleTerminalKill = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'kill' }))
    }
    setWasStopped(true)
    setIsTerminalRunning(false)
    setAwaitingInput(false)
    setRunning(false)
  }

  const handleAnalyze = async () => {
    setError('')
    setAnalyzing(true)
    setBottomTab('diagnostics')
    setIsBottomCollapsed(false)

    try {
      const response = await fetch(`${API_URL}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language }),
      })

      const data = await response.json()
      if (!response.ok) {
        setError(data.detail || 'Analysis failed')
      } else {
        setAnalysisResult(data)
      }
    } catch (_) {
      setError('Could not reach backend analyzer.')
    } finally {
      setAnalyzing(false)
    }
  }

  const actionsRef = useRef({ handleRun: () => { }, handleAnalyze: () => { } })
  actionsRef.current = { handleRun, handleAnalyze }

  // Keyboard Shortcuts (capture phase so Monaco Editor doesn't swallow Cmd+Enter / Cmd+P)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        if (e.shiftKey) {
          actionsRef.current.handleAnalyze()
        } else {
          actionsRef.current.handleRun()
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault()
        e.stopPropagation()
        setShowCommandPalette((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [])

  const handleEditorWillMount = (monaco) => {
    monaco.editor.defineTheme('codelens-black', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#000000',
        'editorGutter.background': '#000000',
        'editorLineNumber.foreground': '#4b5563',
        'editorLineNumber.activeForeground': '#ffffff',
        'editor.lineHighlightBackground': '#111111',
        'editorCursor.foreground': '#ffffff',
        'editorWhitespace.foreground': '#222222',
      },
    })
    monaco.editor.defineTheme('codelens-white', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#ffffff',
        'editorGutter.background': '#ffffff',
        'editorLineNumber.foreground': '#94a3b8',
        'editorLineNumber.activeForeground': '#0f172a',
        'editor.lineHighlightBackground': '#f8fafc',
        'editorCursor.foreground': '#000000',
      },
    })
  }

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor
    editor.onDidChangeCursorPosition((e) => {
      setCursorPos({ line: e.position.lineNumber, col: e.position.column })
    })

    if (monaco) {
      monaco.editor.setTheme(isLight ? 'codelens-white' : 'codelens-black')
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
        actionsRef.current.handleRun()
      })
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => {
        actionsRef.current.handleAnalyze()
      })
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyP, () => {
        setShowCommandPalette((prev) => !prev)
      })
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Slash, () => {
        editor.getAction('editor.action.commentLine')?.run()
      })
    }
  }

  const currentLangConfig = LANGUAGES.find((l) => l.value === language) || LANGUAGES[0]

  const getSpectrumIndex = (complexityStr) => {
    if (!complexityStr) return -1
    const s = complexityStr.toLowerCase()
    if (s.includes('o(1)')) return 0
    if (s.includes('log n') && !s.includes('n log')) return 1
    if (s === 'o(n)') return 2
    if (s.includes('n log n')) return 3
    if (s.includes('n^2') || s.includes('n²')) return 4
    if (s.includes('2^n') || s.includes('n!')) return 5
    return 2
  }

  const activeSpectrumIdx = analysisResult ? getSpectrumIndex(analysisResult.estimated_time_complexity) : -1

  if (currentView === 'landing') {
    return (
      <LandingPage
        onLaunchStudio={() => {
          if (typeof window !== 'undefined') window.location.hash = 'studio'
          setCurrentView('compiler')
        }}
      />
    )
  }

  return (
    <div className={`h-screen w-screen flex flex-col overflow-hidden font-sans select-none ${isLight ? 'bg-[#fafaf8] text-stone-800' : 'bg-[#0b0d11] text-zinc-200'}`}>
      {/* 1. Top Navbar (Human-Crafted Precision Studio Bar) */}
      <header className={`h-11 border-b px-3.5 flex items-center justify-between text-xs shrink-0 z-30 ${isLight ? 'bg-white border-stone-200' : 'bg-[#11141a] border-white/[0.08]'}`}>
        {/* Left: Brand & Breadcrumb */}
        <div className="flex items-center gap-3">
          <div
            onClick={() => {
              if (typeof window !== 'undefined') window.location.hash = ''
              setCurrentView('landing')
            }}
            className="flex items-center gap-2 font-bold text-sm cursor-pointer hover:opacity-85 transition group"
            title="Return to Home"
          >
            <img src="/icons/mark-v2.svg" alt="CodeLens logo" className="w-5 h-5 rounded shadow-xs group-hover:scale-105 transition-transform" />
            <span className={`font-semibold tracking-tight ${isLight ? 'text-stone-900' : 'text-zinc-100'}`}>CodeLens</span>
          </div>

          <div className={`hidden sm:flex items-center gap-1.5 text-xs font-mono pl-3 border-l ${isLight ? 'text-stone-400 border-stone-200' : 'text-zinc-500 border-white/[0.08]'}`}>
            <span>Studio</span>
            <span>/</span>
            <span className={`font-medium ${isLight ? 'text-stone-800' : 'text-zinc-200'}`}>{currentFileName}</span>
          </div>
        </div>

        {/* Center: Command Palette Search Bar */}
        <div
          onClick={() => setShowCommandPalette(true)}
          className={`hidden md:flex items-center justify-between px-3 py-1.5 rounded-md border text-xs cursor-pointer w-72 lg:w-96 transition ${isLight ? 'bg-[#f6f6f2] hover:bg-[#efefe9] border-stone-200 text-stone-500' : 'bg-[#0b0d11] hover:bg-[#161a22] border-white/[0.08] text-zinc-400'
            }`}
        >
          <div className="flex items-center gap-2">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-70">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span className="truncate text-[11px]">Jump to action, language, or theme...</span>
          </div>
          <kbd className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${isLight ? 'bg-white border-stone-300 text-stone-700' : 'bg-[#161a22] border-white/[0.1] text-zinc-300'}`}>
            {isMac ? '⌘ P' : 'Ctrl+P'}
          </kbd>
        </div>

        {/* Right: Actions & Theme Toggle */}
        <div className="flex items-center gap-2 text-xs">
          <span className={`hidden xl:flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-mono border ${isLight ? 'bg-[#f6f6f2] border-stone-200 text-stone-600' : 'bg-[#0b0d11] border-white/[0.08] text-zinc-400'
            }`}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Ready</span>
          </span>

          <button
            onClick={() => setShowShortcutsModal(true)}
            className={`transition px-2 py-1 rounded text-xs cursor-pointer hidden sm:inline ${isLight ? 'text-stone-600 hover:text-stone-900 hover:bg-stone-100' : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'}`}
          >
            Shortcuts
          </button>

          <button
            onClick={() => {
              setCurrentView('landing')
              window.location.hash = ''
            }}
            className={`transition px-2 py-1 rounded text-xs cursor-pointer hidden sm:inline ${isLight ? 'text-stone-600 hover:text-stone-900 hover:bg-stone-100' : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'}`}
          >
            About
          </button>

          {/* 1-Click Theme Toggle Button */}
          <button
            onClick={() => setIsLight(!isLight)}
            className={`p-1.5 rounded-md border transition cursor-pointer flex items-center justify-center ${isLight ? 'border-stone-200 bg-[#f6f6f2] hover:bg-stone-200/70 text-stone-700' : 'border-white/[0.1] bg-[#161a22] hover:bg-white/[0.08] text-zinc-300'
              }`}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {isLight ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* 2. Main Middle Body (Activity Bar + File Explorer + Editor + Terminal) */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* A. Far Left Activity Bar */}
        <aside className={`w-11 border-r flex flex-col items-center py-2.5 gap-4 shrink-0 z-10 ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-[#0a0c0f] border-[#1f232b]'}`}>
          <button
            onClick={() => {
              if (activeActivityTab === 'files' && showSidebar) {
                setShowSidebar(false)
              } else {
                setActiveActivityTab('files')
                setShowSidebar(true)
              }
            }}
            className={`p-2 rounded transition cursor-pointer relative ${activeActivityTab === 'files' && showSidebar
              ? 'text-white'
              : 'text-zinc-500 hover:text-zinc-300'
              }`}
            title="Explorer (Files)"
          >
            {activeActivityTab === 'files' && showSidebar && (
              <span className="absolute left-0 top-1 bottom-1 w-0.5 rounded-r" style={{ backgroundColor: activePalette.accent }} />
            )}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </button>

          <button
            onClick={() => setShowCommandPalette(true)}
            className="p-2 text-zinc-500 hover:text-zinc-300 transition cursor-pointer"
            title="Command Palette (⌘P / Ctrl+P)"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>

          <button
            onClick={() => {
              const blob = new Blob([code], { type: 'text/plain;charset=utf-8' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = activeFile.name
              a.click()
              URL.revokeObjectURL(url)
              showToast(`Downloaded ${activeFile.name}`)
            }}
            className="p-2 text-zinc-500 hover:text-zinc-300 transition cursor-pointer"
            title="Download Current File"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </button>

          <button
            onClick={handleCreateNewFile}
            className="p-2 text-zinc-500 hover:text-zinc-300 transition cursor-pointer"
            title="New File"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </aside>

        {/* B. Files Explorer Sidebar */}
        {showSidebar && (
          <aside className={`w-48 lg:w-56 border-r flex flex-col shrink-0 text-xs select-none ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0c0e12] border-[#1f232b]'}`}>
            {/* Sidebar Title & Actions */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-inherit text-[11px] font-mono font-semibold tracking-wider text-zinc-400">
              <span>FILES</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCreateNewFile}
                  className="text-zinc-400 hover:text-white transition cursor-pointer"
                  title="New File"
                >
                  +
                </button>
                <button
                  onClick={() => setShowSidebar(false)}
                  className="text-zinc-500 hover:text-zinc-300 transition cursor-pointer"
                  title="Hide Sidebar"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* File List */}
            <div className="flex-1 overflow-y-auto py-1 font-mono text-xs">
              {files.map((f) => {
                const isActive = f.id === activeFileId
                return (
                  <div
                    key={f.id}
                    onClick={() => handleSelectFile(f)}
                    className={`px-3 py-1.5 flex items-center justify-between cursor-pointer group transition relative ${isActive
                      ? isLight
                        ? 'bg-slate-200 text-slate-900 font-semibold'
                        : 'bg-[#151922] text-white font-medium'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                      }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-0 bottom-0 w-0.5" style={{ backgroundColor: activePalette.accent }} />
                    )}
                    <div className="flex items-center gap-2 truncate">
                      <span className={`text-[10px] uppercase font-bold ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        {f.ext}
                      </span>
                      <span className="truncate">{f.name}</span>
                    </div>

                    <button
                      onClick={(e) => handleCloseFile(f.id, e)}
                      className="opacity-0 group-hover:opacity-100 hover:text-rose-400 transition text-[10px] px-1"
                      title="Close file"
                    >
                      ✕
                    </button>
                  </div>
                )
              })}
            </div>
          </aside>
        )}

        {/* C. Center Editor & Bottom Panel */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0 bg-[#08090c]">
          {/* Editor Header Tab Bar */}
          <div className={`h-9 border-b flex items-center justify-between px-2.5 shrink-0 text-xs ${isLight ? 'bg-[#f4f4f0] border-stone-200' : 'bg-[#11141a] border-white/[0.08]'}`}>
            {/* Active Tab + Language Selector */}
            <div className="flex items-center gap-2">
              <div
                className={`flex items-center gap-2 px-3 py-1.5 border-t-2 font-mono text-xs cursor-pointer ${isLight ? 'bg-white text-stone-900 font-semibold' : 'bg-[#0b0d11] text-zinc-100'
                  }`}
                style={{ borderTopColor: activePalette.accent }}
              >
                <span className="text-[10px] uppercase font-bold" style={{ color: activePalette.accent }}>{activeFile.ext}</span>
                <span>{activeFile.name}</span>
                <span
                  onClick={(e) => handleCloseFile(activeFile.id, e)}
                  className="text-zinc-500 hover:text-zinc-300 ml-1 text-[10px] cursor-pointer"
                >
                  ✕
                </span>
              </div>

              <select
                value={language}
                onChange={(e) => switchActiveLanguage(e.target.value)}
                aria-label="Select language"
                className={`text-[11px] font-mono rounded px-2 py-1 border cursor-pointer focus:outline-none ${isLight
                  ? 'bg-white border-stone-300 text-stone-800'
                  : 'bg-[#000000] border-white/[0.12] text-zinc-200'
                  }`}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label} ({l.version})
                  </option>
                ))}
              </select>

              <button
                onClick={() => {
                  editorRef.current?.focus()
                  editorRef.current?.getAction('editor.action.commentLine')?.run()
                }}
                title={`Toggle Comment (${isMac ? '⌘ /' : 'Ctrl+/'})`}
                className={`text-[11px] font-mono rounded px-2 py-1 border cursor-pointer transition ${isLight
                  ? 'bg-white border-stone-300 text-stone-700 hover:bg-stone-100'
                  : 'bg-[#000000] border-white/[0.12] text-zinc-300 hover:text-white hover:border-white/25'
                  }`}
              >
                // Comment
              </button>
            </div>

            {/* Right Tools: Flowchart, Share, Capture, Focus */}
            <div className={`flex items-center gap-2 text-xs font-sans ${isLight ? 'text-stone-600' : 'text-zinc-400'}`}>
              <button
                onClick={() => setShowFlowchartPanel((prev) => !prev)}
                className="transition cursor-pointer text-xs flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium border"
                style={
                  showFlowchartPanel
                    ? {
                      backgroundColor: `${activePalette.accent}18`,
                      borderColor: `${activePalette.accent}45`,
                      color: activePalette.accent,
                    }
                    : { borderColor: 'transparent' }
                }
                title="Toggle Live Code Flowchart"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="5" rx="1.5" />
                  <rect x="14" y="16" width="7" height="5" rx="1.5" />
                  <path d="M6.5 8v4a2 2 0 0 0 2 2h7a2 2 0 0 1 2 2" />
                </svg>
                <span>Flowchart {showFlowchartPanel ? 'ON' : 'OFF'}</span>
              </button>

              <button
                onClick={handleAnalyze}
                className={`transition cursor-pointer text-xs flex items-center gap-1.5 px-2 py-1 rounded-md ${isLight ? 'hover:bg-stone-200/70 hover:text-stone-900' : 'hover:bg-white/[0.05] hover:text-white'}`}
                title="Run AST Complexity Analysis"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
                <span className="hidden sm:inline">Analyze</span>
              </button>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(code)
                  showToast('✓ Code copied')
                }}
                className="hover:text-white transition cursor-pointer text-xs hidden sm:inline"
              >
                Share
              </button>
              <button
                onClick={() => {
                  const svgEl = document.querySelector('svg[viewBox]')
                  if (svgEl) {
                    const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml;charset=utf-8' })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `${activeFile.name.replace(/\.[^.]+$/, '')}-flowchart.svg`
                    a.click()
                    URL.revokeObjectURL(url)
                    showToast('Flowchart SVG downloaded')
                  } else {
                    showToast('Open Flowchart to capture')
                  }
                }}
                className="hover:text-white transition cursor-pointer text-xs hidden sm:inline"
              >
                Capture
              </button>
              <button
                onClick={() => setIsBottomCollapsed(!isBottomCollapsed)}
                className="hover:text-white transition cursor-pointer text-xs"
              >
                Focus
              </button>
            </div>
          </div>

          {/* Main Middle Row: Monaco Editor on Left + Flowchart on Right */}
          <div className="flex-1 flex overflow-hidden min-h-0">
            {/* Monaco Editor Viewport - Left */}
            <div className={`flex-1 min-w-0 min-h-0 h-full ${isLight ? 'bg-white' : 'bg-[#000000]'}`}>
              <Editor
                height="100%"
                language={currentLangConfig.monaco}
                value={code}
                onChange={(val) => setCode(val || '')}
                beforeMount={handleEditorWillMount}
                onMount={handleEditorDidMount}
                theme={isLight ? 'codelens-white' : 'codelens-black'}
                options={{
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', Consolas, Menlo, monospace",
                  fontLigatures: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  lineNumbers: 'on',
                  lineHeight: 20,
                  smoothScrolling: true,
                  padding: { top: 10, bottom: 10 },
                  renderLineHighlight: 'all',
                }}
              />
            </div>

            {/* Live Flowchart on the Right Side */}
            {showFlowchartPanel && (
              <div className={`w-[42%] min-w-[260px] max-w-[460px] shrink-0 h-full border-l ${isLight ? 'border-stone-200' : 'border-white/[0.08]'}`}>
                <FlowchartPanel code={code} language={language} isLight={isLight} accentColor={activePalette.accent} />
              </div>
            )}
          </div>

          {/* Cursor-Based Terminal Resize Splitter */}
          <div
            onMouseDown={handleTerminalResizeStart}
            title="Drag to resize terminal"
            className={`h-1.5 w-full cursor-ns-resize flex items-center justify-center shrink-0 group transition-colors ${
              isLight ? 'bg-stone-200 hover:bg-stone-300' : 'bg-[#11141a] hover:bg-white/20'
            }`}
          >
            <span className="w-10 h-0.5 rounded-full bg-zinc-500/60 group-hover:bg-white transition-colors" />
          </div>

          {/* Runner & Input Control Bar (Right below Code Editor) */}
          <div className={`h-10 border-b px-3 flex items-center justify-between shrink-0 text-xs ${isLight ? 'bg-[#f4f4f0] border-stone-200' : 'bg-[#0c0e13] border-white/[0.08]'}`}>
            <div className="flex items-center gap-3">
              {isTerminalRunning ? (
                <button
                  onClick={handleTerminalKill}
                  className="text-white bg-transparent hover:bg-white/[0.06] border border-zinc-600 px-3.5 py-1 rounded-md text-xs font-semibold flex items-center gap-2 cursor-pointer transition"
                >
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-rose-500 inline-block" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  onClick={handleRun}
                  disabled={running}
                  className="text-white font-semibold px-3.5 py-1 rounded-md text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition disabled:opacity-50 border border-white/15 hover:opacity-90"
                  style={{ backgroundColor: activePalette.primary }}
                >
                  {running ? (
                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  )}
                  <span>Run</span>
                </button>
              )}

              <button
                onClick={() => {
                  setShowPreInput((v) => !v)
                  setShowArgsInput(false)
                }}
                className={`px-2 py-1 text-xs cursor-pointer transition flex items-center gap-1 font-medium ${showPreInput
                  ? 'text-white'
                  : isLight ? 'text-stone-600 hover:text-stone-900' : 'text-zinc-300 hover:text-white'
                  }`}
              >
                <span>{showPreInput ? '⌄' : '›'}</span>
                <span>Input</span>
                {preInputText.trim() && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activePalette.accent }} />}
              </button>

              <button
                onClick={() => {
                  setShowArgsInput((v) => !v)
                  setShowPreInput(false)
                }}
                className={`px-2 py-1 text-xs cursor-pointer transition font-medium ${showArgsInput
                  ? 'text-white'
                  : isLight ? 'text-stone-600 hover:text-stone-900' : 'text-zinc-300 hover:text-white'
                  }`}
              >
                Arguments{cliArgs.trim() ? ' •' : ''}
              </button>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-400">
              {isTerminalRunning && wsStatusText && <span>{wsStatusText}</span>}
            </div>
          </div>

          {/* Optional Pre-Run Input or CLI Arguments Drawer */}
          {(showPreInput || showArgsInput) && (
            <div className={`px-3 py-2 border-b text-xs font-mono ${isLight ? 'bg-stone-100 border-stone-200 text-stone-900' : 'bg-[#0a0c10] border-zinc-800 text-white'}`}>
              {showPreInput && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span>Pre-filled Standard Input (optional — or type interactively below while running)</span>
                    {preInputText && (
                      <button onClick={() => setPreInputText('')} className="hover:text-white cursor-pointer">Clear</button>
                    )}
                  </div>
                  <textarea
                    value={preInputText}
                    onChange={(e) => setPreInputText(e.target.value)}
                    rows={2}
                    placeholder="Optional lines sent immediately on Run..."
                    className={`w-full rounded border px-2 py-1 text-xs font-mono focus:outline-none ${isLight ? 'bg-white border-stone-300 text-stone-900' : 'bg-black border-zinc-700 text-white'
                      }`}
                  />
                </div>
              )}
              {showArgsInput && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-zinc-400 shrink-0">Args:</span>
                  <input
                    type="text"
                    value={cliArgs}
                    onChange={(e) => setCliArgs(e.target.value)}
                    placeholder="e.g. arg1 arg2 --flag"
                    className={`flex-1 rounded border px-2 py-1 text-xs font-mono focus:outline-none ${isLight ? 'bg-white border-stone-300 text-stone-900' : 'bg-black border-zinc-700 text-white'
                      }`}
                  />
                </div>
              )}
            </div>
          )}

          {/* Bottom Panel (Output / Diagnostics) */}
          <div
            style={{
              height: isBottomCollapsed ? 32 : isBottomMaximized ? '78vh' : terminalHeight,
            }}
            className={`border-t flex flex-col shrink-0 ${isLight ? 'bg-slate-950 text-white border-slate-200' : 'bg-[#000000] text-white border-[#1f232b]'}`}
          >
            {/* Panel Tabs Header */}
            <div className="h-8 px-3 border-b border-zinc-800 flex items-center justify-between text-xs shrink-0 select-none">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    setBottomTab('output')
                    setIsBottomCollapsed(false)
                  }}
                  className={`h-8 flex items-center gap-1.5 font-medium transition cursor-pointer text-xs relative ${bottomTab === 'output' && !isBottomCollapsed
                    ? 'text-white'
                    : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                  <span>Output</span>
                  {bottomTab === 'output' && !isBottomCollapsed && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />
                  )}
                </button>

                <button
                  onClick={() => {
                    setBottomTab('diagnostics')
                    setIsBottomCollapsed(false)
                  }}
                  className={`h-8 flex items-center gap-1.5 font-medium transition cursor-pointer text-xs relative ${bottomTab === 'diagnostics' && !isBottomCollapsed
                    ? 'text-white'
                    : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                  <span>Diagnostics</span>
                  {bottomTab === 'diagnostics' && !isBottomCollapsed && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />
                  )}
                </button>
              </div>

              {/* Right Panel Control Icons */}
              <div className="flex items-center gap-3 text-zinc-400 text-xs font-mono">
                {!isTerminalRunning && wasStopped ? (
                  <span className="text-amber-400 flex items-center gap-1 text-[11px]">
                    <span>⚠</span>
                    <span>Stopped</span>
                  </span>
                ) : !isTerminalRunning && runResult ? (
                  <span className={`text-[11px] ${runResult.success ? 'text-zinc-300' : 'text-rose-400'}`}>
                    {runResult.success ? `ran in ${runResult.execution_time_ms} ms` : `exit ${runResult.exit_code}`}
                  </span>
                ) : null}

                {terminalLogs && (
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(terminalLogs)
                      showToast('Output copied')
                    }}
                    className="hover:text-white transition cursor-pointer"
                    title="Copy output"
                  >
                    Copy
                  </button>
                )}

                <button
                  onClick={() => {
                    setTerminalLogs('')
                    setRunResult(null)
                    setWasStopped(false)
                  }}
                  className="hover:text-white transition cursor-pointer flex items-center gap-1"
                  title="Clear output"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 20H7L3 16c-.8-.8-.8-2 0-2.8L13.4 2.8c.8-.8 2-.8 2.8 0L21 7.6c.8.8.8 2 0 2.8L11 20" />
                  </svg>
                  <span>Clear</span>
                </button>

                <button
                  onClick={() => setIsBottomMaximized(!isBottomMaximized)}
                  className="hover:text-white transition cursor-pointer"
                  title="Maximize Panel"
                >
                  ⛶
                </button>

                <button
                  onClick={() => setIsBottomCollapsed(!isBottomCollapsed)}
                  className="hover:text-white transition cursor-pointer"
                  title="Toggle Panel"
                >
                  {isBottomCollapsed ? '⌃' : '⌄'}
                </button>
              </div>
            </div>

            {/* Sub-header strip (Active filename + Waiting for input + End input) */}
            {!isBottomCollapsed && bottomTab === 'output' && (
              <div className="h-7 px-3 border-b border-zinc-800/80 flex items-center gap-4 text-[11px] font-mono text-zinc-400 shrink-0 bg-[#0b0d12]">
                <span className="text-zinc-200">{activeFile.name}</span>
                {isTerminalRunning && awaitingInput && (
                  <>
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="2" y="4" width="20" height="16" rx="2" />
                        <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10" />
                      </svg>
                      <span>Waiting for input</span>
                    </span>
                    <button
                      onClick={handleTerminalEof}
                      className="underline text-zinc-200 hover:text-white cursor-pointer"
                    >
                      End input
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Panel Body Content (Always Crisp White Text) */}
            {!isBottomCollapsed && (
              <div className="flex-1 p-3 overflow-y-auto font-mono text-xs text-white leading-relaxed">
                {bottomTab === 'output' && (
                  <div className="flex flex-col h-full">
                    {terminalLogs ? (
                      <pre className="whitespace-pre-wrap font-mono text-white selection:bg-zinc-700 selection:text-white">
                        {terminalLogs}
                      </pre>
                    ) : running && wsStatusText ? (
                      <p className="text-zinc-400 italic select-none py-2">{wsStatusText}</p>
                    ) : !isTerminalRunning ? (
                      <p className="text-zinc-500 italic select-none py-4">
                        Press Run or {isMac ? '⌘ ↵' : 'Ctrl+Enter'} to run your code.
                      </p>
                    ) : null}

                    {/* Interactive Input Box — Enter sends, Ctrl+D ends input */}
                    {isTerminalRunning && awaitingInput && (
                      <form
                        onSubmit={handleTerminalInputSubmit}
                        className="flex items-center gap-2.5 mt-2"
                      >
                        <input
                          ref={terminalInputRef}
                          type="text"
                          value={terminalInputVal}
                          onChange={(e) => setTerminalInputVal(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.ctrlKey && e.key.toLowerCase() === 'd') {
                              e.preventDefault()
                              handleTerminalEof()
                            }
                          }}
                          autoFocus
                          className="w-72 max-w-[65%] bg-black border border-zinc-400/70 rounded-xs px-2.5 py-1 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-white"
                          placeholder="Type input..."
                        />
                        <button
                          type="submit"
                          title="Send input (Enter)"
                          className="text-zinc-300 hover:text-white cursor-pointer p-1"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="22" y1="2" x2="11" y2="13" />
                            <polygon points="22 2 15 22 11 13 2 9 22 2" />
                          </svg>
                        </button>
                        <span className="text-[11px] text-zinc-400 select-none">
                          Enter sends. Ctrl+D ends input.
                        </span>
                      </form>
                    )}
                    <div ref={terminalBottomRef} />
                  </div>
                )}

                {bottomTab === 'diagnostics' && (
                  <div className="space-y-3">
                    {analyzing ? (
                      <p className="text-zinc-400">Analyzing code complexity...</p>
                    ) : error ? (
                      <p className="text-rose-400 text-xs">{error}</p>
                    ) : analysisResult ? (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-6 text-xs font-mono">
                          <div>Time Complexity: <span className="text-emerald-400 font-bold text-sm">{analysisResult.estimated_time_complexity}</span></div>
                          <div>Space Complexity: <span className="text-indigo-400 font-bold text-sm">{analysisResult.estimated_space_complexity}</span></div>
                        </div>
                        {analysisResult.explanation && (
                          <p className="text-zinc-300 text-xs leading-relaxed">{analysisResult.explanation}</p>
                        )}
                        {analysisResult.bottlenecks && analysisResult.bottlenecks.length > 0 && (
                          <div className="space-y-1 pt-1">
                            <div className="text-[11px] uppercase tracking-wider text-zinc-400">Bottlenecks</div>
                            {analysisResult.bottlenecks.map((b, idx) => (
                              <div key={idx} className="text-xs text-amber-300 font-mono">
                                Line {b.line}: {b.reason || b.construct || JSON.stringify(b)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-zinc-500 italic">Click Analyze or Diagnostics to inspect time & space complexity.</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Bottom Status Bar (VS Code Style) */}
      <footer className={`h-6 border-t px-3 flex items-center justify-between text-[11px] font-mono shrink-0 select-none ${isLight ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-[#08090c] border-[#1f232b] text-zinc-400'
        }`}>
        <div className="flex items-center gap-3">
          <span className="font-semibold" style={{ color: activePalette.accent }}>{currentLangConfig.label}</span>
          <span>Ln {cursorPos.line}, Col {cursorPos.col}</span>
          <span>Spaces: 4</span>
          <span>UTF-8</span>
        </div>
      </footer>

      {/* Shortcuts Modal */}
      {showShortcutsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-[#12151c] border border-zinc-700 rounded-lg max-w-sm w-full p-4 text-xs text-zinc-200 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800 font-bold text-sm">
              <span>Keyboard Shortcuts</span>
              <button onClick={() => setShowShortcutsModal(false)} className="hover:text-white cursor-pointer">✕</button>
            </div>
            <div className="py-3 space-y-1 font-mono">
              <div
                onClick={() => { setShowShortcutsModal(false); handleRun(); }}
                className="flex justify-between items-center px-2 py-1.5 rounded hover:bg-white/[0.06] cursor-pointer"
              >
                <span>Run Code</span>
                <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">{isMac ? '⌘ Enter' : 'Ctrl+Enter'}</kbd>
              </div>
              <div
                onClick={() => { setShowShortcutsModal(false); handleAnalyze(); }}
                className="flex justify-between items-center px-2 py-1.5 rounded hover:bg-white/[0.06] cursor-pointer"
              >
                <span>Analyze Complexity</span>
                <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">{isMac ? '⇧ ⌘ Enter' : 'Ctrl+Shift+Enter'}</kbd>
              </div>
              <div
                onClick={() => { setShowShortcutsModal(false); setShowCommandPalette(true); }}
                className="flex justify-between items-center px-2 py-1.5 rounded hover:bg-white/[0.06] cursor-pointer"
              >
                <span>Command Palette</span>
                <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">{isMac ? '⌘ P' : 'Ctrl+P'}</kbd>
              </div>
              <div
                onClick={() => {
                  setShowShortcutsModal(false)
                  setTimeout(() => {
                    editorRef.current?.focus()
                    editorRef.current?.getAction('editor.action.commentLine')?.run()
                  }, 50)
                }}
                className="flex justify-between items-center px-2 py-1.5 rounded hover:bg-white/[0.06] cursor-pointer"
              >
                <span>Toggle Line Comment</span>
                <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">{isMac ? '⌘ /' : 'Ctrl+/'}</kbd>
              </div>
              <div
                onClick={() => {
                  setShowShortcutsModal(false)
                  setTimeout(() => {
                    editorRef.current?.focus()
                    editorRef.current?.getAction('editor.action.blockComment')?.run()
                  }, 50)
                }}
                className="flex justify-between items-center px-2 py-1.5 rounded hover:bg-white/[0.06] cursor-pointer"
              >
                <span>Toggle Block Comment</span>
                <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">{isMac ? '⇧ ⌥ A' : 'Shift+Alt+A'}</kbd>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* About Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-[#12151c] border border-zinc-700 rounded-lg max-w-md w-full p-4 text-xs text-zinc-200 shadow-2xl space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800 font-bold text-sm">
              <span>About CodeLens Studio</span>
              <button onClick={() => setShowAboutModal(false)} className="hover:text-white cursor-pointer">✕</button>
            </div>
            <p className="text-zinc-300 leading-relaxed">
              CodeLens Studio is a multi-language browser IDE with a live AST Flowchart Maker, sub-second code runner (Python, C, C++, Java), and static Big-O complexity diagnostics. Built by Parikshit Thakur.
            </p>
          </div>
        </div>
      )}

      {/* Command Palette Modal */}
      {showCommandPalette && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-xs p-4"
          onClick={() => {
            setShowCommandPalette(false)
            setPaletteQuery('')
          }}
        >
          <div className="bg-[#11141a] border border-white/[0.12] rounded-lg max-w-lg w-full overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-3 border-b border-white/[0.08] flex items-center gap-2.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-400 shrink-0">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                autoFocus
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                placeholder="Type an action or color theme (run, analyze, amethyst, emerald, rose)..."
                className="bg-transparent w-full text-xs outline-none text-white font-mono"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setShowCommandPalette(false)
                    setPaletteQuery('')
                  }
                }}
              />
            </div>
            <div className="p-2 text-xs font-mono space-y-1 max-h-80 overflow-y-auto">
              {[
                {
                  key: 'run',
                  label: 'Run Current File',
                  hint: isMac ? '⌘ ↵' : 'Ctrl+Enter',
                  action: () => handleRun(),
                },
                {
                  key: 'analyze complexity big-o',
                  label: 'Analyze Big-O Complexity',
                  hint: isMac ? '⇧ ⌘ ↵' : 'Ctrl+Shift+Enter',
                  action: () => handleAnalyze(),
                },
                {
                  key: 'light dark mode theme',
                  label: isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode',
                  hint: 'Toggle',
                  action: () => setIsLight(!isLight),
                },
                {
                  key: 'comment line toggle // #',
                  label: 'Toggle Line Comment',
                  hint: isMac ? '⌘ /' : 'Ctrl+/',
                  action: () => setTimeout(() => {
                    editorRef.current?.focus()
                    editorRef.current?.getAction('editor.action.commentLine')?.run()
                  }, 30),
                },
                {
                  key: 'block comment /* */',
                  label: 'Toggle Block Comment',
                  hint: isMac ? '⇧ ⌥ A' : 'Shift+Alt+A',
                  action: () => setTimeout(() => {
                    editorRef.current?.focus()
                    editorRef.current?.getAction('editor.action.blockComment')?.run()
                  }, 30),
                },
                ...LANGUAGES.map((l) => ({
                  key: `language ${l.label} ${l.value} ${l.ext}`,
                  label: `Language: ${l.label} (${l.version})`,
                  hint: language === l.value ? 'Active' : 'Switch',
                  action: () => switchActiveLanguage(l.value),
                })),
              ]
                .filter((item) => !paletteQuery.trim() || `${item.label} ${item.key}`.toLowerCase().includes(paletteQuery.toLowerCase()))
                .map((item) => (
                  <div
                    key={item.label}
                    onClick={() => {
                      item.action()
                      setShowCommandPalette(false)
                      setPaletteQuery('')
                    }}
                    className="px-3 py-2 hover:bg-white/[0.06] rounded cursor-pointer flex justify-between items-center text-zinc-200"
                  >
                    <span>{item.label}</span>
                    <span className="text-zinc-500">{item.hint}</span>
                  </div>
                ))}

              <div className="px-3 pt-2 pb-1 text-[10px] uppercase tracking-wider text-zinc-500 border-t border-white/[0.06] mt-1">
                Change Studio Color
              </div>
              {Object.values(STUDIO_PALETTES)
                .filter((p) => !paletteQuery.trim() || `${p.name} color theme`.toLowerCase().includes(paletteQuery.toLowerCase()))
                .map((p) => {
                  const isCurrent = studioPaletteId === p.id
                  return (
                    <div
                      key={p.id}
                      onClick={() => {
                        selectStudioPalette(p.id)
                        setShowCommandPalette(false)
                        setPaletteQuery('')
                      }}
                      className="px-3 py-2 hover:bg-white/[0.06] rounded cursor-pointer flex justify-between items-center text-zinc-200"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.accent }} />
                        <span>Color: {p.name}</span>
                      </div>
                      <span className="text-[10px]" style={{ color: isCurrent ? p.accent : '#71717a' }}>
                        {isCurrent ? 'Active' : 'Apply'}
                      </span>
                    </div>
                  )
                })}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-8 right-6 z-50 bg-[#161b22] text-white border border-zinc-700 px-4 py-2 rounded shadow-2xl text-xs flex items-center gap-2 font-mono">
          <span>✓</span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
