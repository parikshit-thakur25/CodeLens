import { useState, useEffect, useRef } from 'react'
import Editor from '@monaco-editor/react'
import LandingPage from './LandingPage'
import FlowchartPanel from './FlowchartPanel'
import { STUDIO_PALETTES_MAP } from './palettes'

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
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = Number(localStorage.getItem('codelens:sidebar_width'))
      if (saved >= 120 && saved <= 340) return saved
    }
    return 172
  })
  const [folders, setFolders] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = JSON.parse(localStorage.getItem('codelens:workspace_folders') || '[]')
        if (Array.isArray(saved)) return saved
      } catch (_) {}
    }
    return []
  })
  const [activeActivityTab, setActiveActivityTab] = useState('files') // 'files'
  const [bottomTab, setBottomTab] = useState('output') // 'output', 'diagnostics'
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

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('codelens:sidebar_width', String(sidebarWidth))
        localStorage.setItem('codelens:workspace_folders', JSON.stringify(folders))
      } catch (_) {}
    }
  }, [sidebarWidth, folders])

  const handleSidebarResizeStart = (e) => {
    e.preventDefault()
    const startX = e.clientX
    const startW = sidebarWidth
    document.body.style.cursor = 'ew-resize'
    const onMove = (ev) => {
      const next = Math.min(340, Math.max(120, startW + (ev.clientX - startX)))
      setSidebarWidth(next)
      setShowSidebar(true)
    }
    const onUp = () => {
      document.body.style.cursor = ''
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const [showFolderMenu, setShowFolderMenu] = useState(false)
  const folderInputRef = useRef(null)
  const [showGithubModal, setShowGithubModal] = useState(false)
  const [githubRepoInput, setGithubRepoInput] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('codelens:github_repo') || ''
    }
    return ''
  })
  const [githubLoading, setGithubLoading] = useState(false)
  const [githubError, setGithubError] = useState('')

  const handleImportGithubRepo = async (e) => {
    e?.preventDefault()
    const raw = githubRepoInput.trim()
    if (!raw) return
    const cleaned = raw
      .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
      .replace(/\.git$/i, '')
      .replace(/\/+$/, '')
    const parts = cleaned.split('/').filter(Boolean)
    if (parts.length < 2) {
      setGithubError('Enter owner/repo or a GitHub repository URL.')
      return
    }
    const repoSlug = `${parts[0]}/${parts[1]}`
    setGithubLoading(true)
    setGithubError('')
    try {
      const res = await fetch(`https://api.github.com/repos/${repoSlug}/contents`)
      const data = await res.json()
      if (!res.ok || !Array.isArray(data)) {
        setGithubError(data?.message || 'Could not fetch repository contents.')
        return
      }
      const allowedExt = new Set(['c', 'cpp', 'cc', 'py', 'java'])
      const codeEntries = data
        .filter((item) => item.type === 'file' && item.download_url && (typeof item.size !== 'number' || item.size <= 100000))
        .filter((item) => allowedExt.has((item.name.split('.').pop() || '').toLowerCase()))
        .slice(0, 15)

      if (codeEntries.length === 0) {
        setGithubError('No .c, .cpp, .py, or .java files (<= 100 KB) found in the repo root.')
        return
      }

      const loaded = await Promise.all(
        codeEntries.map(async (item) => {
          const text = await fetch(item.download_url).then((r) => r.text())
          const ext = item.name.split('.').pop().toLowerCase()
          return {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: item.name,
            language: mapExtToLang(ext),
            ext,
            code: text,
          }
        })
      )
      try { localStorage.setItem('codelens:github_repo', repoSlug) } catch (_) {}
      loadOpenedFiles(parts[1], loaded)
      setShowGithubModal(false)
    } catch (_) {
      setGithubError('Network error reaching GitHub API.')
    } finally {
      setGithubLoading(false)
    }
  }

  const mapExtToLang = (ext) => {
    if (ext === 'cpp' || ext === 'cc' || ext === 'cxx') return 'cpp'
    if (ext === 'c') return 'c'
    if (ext === 'java') return 'java'
    if (ext === 'py') return 'python'
    return 'python'
  }

  const handleCreateFolder = () => {
    setShowFolderMenu(false)
    const name = prompt('Enter folder name (e.g. src, utils):', 'src')
    if (!name || !name.trim()) return
    const clean = name.trim()
    if (!folders.includes(clean)) {
      setFolders((prev) => [...prev, clean])
      showToast(`Created folder ${clean}`)
    }
  }

  const loadOpenedFiles = (folderName, loadedFiles) => {
    if (loadedFiles.length === 0) {
      showToast('No supported code files (.c, .cpp, .py, .java) found in folder')
      return
    }
    setFolders((prev) => (prev.includes(folderName) ? prev : [...prev, folderName]))
    setFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.name))
      const fresh = loadedFiles.filter((f) => !existingNames.has(f.name))
      return [...prev, ...fresh]
    })
    setOpenTabIds((prev) => (prev.includes(loadedFiles[0].id) ? prev : [...prev, loadedFiles[0].id]))
    setActiveFileId(loadedFiles[0].id)
    showToast(`Opened ${loadedFiles.length} file(s) from ${folderName}`)
  }

  const handleOpenLocalFolder = async () => {
    setShowFolderMenu(false)
    const allowedExt = new Set(['c', 'cpp', 'cc', 'py', 'java'])
    if (typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function') {
      try {
        const dirHandle = await window.showDirectoryPicker()
        const loaded = []
        for await (const entry of dirHandle.values()) {
          if (entry.kind !== 'file') continue
          const ext = entry.name.includes('.') ? entry.name.split('.').pop().toLowerCase() : ''
          if (!allowedExt.has(ext)) continue
          const fileObj = await entry.getFile()
          const text = await fileObj.text()
          loaded.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: entry.name,
            language: mapExtToLang(ext),
            ext,
            code: text,
          })
          if (loaded.length >= 25) break
        }
        loadOpenedFiles(dirHandle.name, loaded)
        return
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }
    // Fallback for Safari/Firefox: native folder picker input
    folderInputRef.current?.click()
  }

  const handleFolderInputChange = async (e) => {
    const picked = Array.from(e.target.files || [])
    if (picked.length === 0) return
    const allowedExt = new Set(['c', 'cpp', 'cc', 'py', 'java'])
    const firstPath = picked[0].webkitRelativePath || ''
    const folderName = firstPath.includes('/') ? firstPath.split('/')[0] : 'Local Folder'
    const loaded = []
    for (const fileObj of picked) {
      const ext = fileObj.name.includes('.') ? fileObj.name.split('.').pop().toLowerCase() : ''
      if (!allowedExt.has(ext)) continue
      const text = await fileObj.text()
      loaded.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: fileObj.name,
        language: mapExtToLang(ext),
        ext,
        code: text,
      })
      if (loaded.length >= 25) break
    }
    loadOpenedFiles(folderName, loaded)
    e.target.value = ''
  }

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

  // Theme & Telemetry (36 Studio Color Combinations)
  const STUDIO_PALETTES = STUDIO_PALETTES_MAP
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

  const [isLight, setIsLight] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('codelens:color_scheme') === 'light'
    }
    return false
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try { localStorage.setItem('codelens:color_scheme', isLight ? 'light' : 'dark') } catch (_) {}
    }
  }, [isLight])
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 })
  const [toast, setToast] = useState('')

  // Modals & Popups
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [paletteQuery, setPaletteQuery] = useState('')
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)
  const [showShortcutsModal, setShowShortcutsModal] = useState(false)
  const [showAboutModal, setShowAboutModal] = useState(false)

  const wsRef = useRef(null)
  const standbyWsRef = useRef(null)
  const pyodideWorkerRef = useRef(null)
  const pyodideReadyRef = useRef(false)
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

  const [openTabIds, setOpenTabIds] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = JSON.parse(localStorage.getItem('codelens:open_tab_ids') || 'null')
        if (Array.isArray(saved)) return saved
      } catch (_) {}
    }
    return ['1']
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try { localStorage.setItem('codelens:open_tab_ids', JSON.stringify(openTabIds)) } catch (_) {}
    }
  }, [openTabIds])

  const openTabs = openTabIds.map((id) => files.find((f) => f.id === id)).filter(Boolean)

  const handleSelectFile = (file) => {
    setOpenTabIds((prev) => (prev.includes(file.id) ? prev : [...prev, file.id]))
    setActiveFileId(file.id)
  }

  const handleCloseTab = (id, e) => {
    if (e) e.stopPropagation()
    setOpenTabIds((prev) => {
      const next = prev.filter((t) => t !== id)
      if (activeFileId === id) {
        setActiveFileId(next.length > 0 ? next[next.length - 1] : '')
      }
      return next
    })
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
    setOpenTabIds((prev) => [...prev, newFile.id])
    setActiveFileId(newFile.id)
    showToast(`Created ${name}`)
  }

  const handleCloseFile = (id, e) => {
    if (e) e.stopPropagation()
    const remaining = files.filter((f) => f.id !== id)
    setOpenTabIds((prev) => prev.filter((t) => t !== id))
    if (remaining.length === 0) {
      const resetFile = { id: String(Date.now()), name: 'p.cpp', language: 'cpp', ext: 'cpp', code: '' }
      setFiles([resetFile])
      setOpenTabIds([])
      setActiveFileId('')
      showToast('All files cleared')
      return
    }
    setFiles(remaining)
    if (activeFileId === id) {
      const nextOpen = openTabIds.filter((t) => t !== id)
      setActiveFileId(nextOpen.length > 0 ? nextOpen[0] : '')
    }
  }

  const warmStandbySocket = () => {
    if (typeof window === 'undefined') return
    const cur = standbyWsRef.current
    if (cur && (cur.readyState === WebSocket.OPEN || cur.readyState === WebSocket.CONNECTING)) {
      return
    }
    try {
      const rawWsUrl = API_URL.replace(/^http/, 'ws')
      const s = new WebSocket(`${rawWsUrl}/ws/terminal`)
      standbyWsRef.current = s
      s.onclose = () => {
        if (standbyWsRef.current === s) standbyWsRef.current = null
      }
      s.onerror = () => {
        if (standbyWsRef.current === s) standbyWsRef.current = null
      }
    } catch (_) {}
  }

  // Pre-warm backend & keep a standby WebSocket open so Run starts in ~0ms
  useEffect(() => {
    fetch(`${API_URL}/health`).catch(() => { })
    warmStandbySocket()
    const healthTimer = setInterval(() => {
      fetch(`${API_URL}/health`).catch(() => { })
    }, 180000)
    const wsPingTimer = setInterval(() => {
      const s = standbyWsRef.current
      if (s && s.readyState === WebSocket.OPEN) {
        try { s.send(JSON.stringify({ type: 'ping' })) } catch (_) {}
      } else if (!s || s.readyState === WebSocket.CLOSED) {
        warmStandbySocket()
      }
    }, 25000)
    return () => {
      clearInterval(healthTimer)
      clearInterval(wsPingTimer)
    }
  }, [])

  // Lazily preload in-browser Pyodide WASM worker when Python is active
  useEffect(() => {
    if (typeof window === 'undefined' || currentView !== 'compiler' || language !== 'python') return
    if (pyodideWorkerRef.current) return
    try {
      const worker = new Worker('/pyodide-worker.js', { type: 'module' })
      pyodideWorkerRef.current = worker
      worker.onmessage = (ev) => {
        if (ev.data?.type === 'ready') {
          pyodideReadyRef.current = true
        }
      }
      worker.postMessage({ type: 'init' })
    } catch (_) {}
  }, [currentView, language])

  const codeDemandsInput = (src) => {
    if (!src) return false
    return /\b(input|scanf|gets|fgets|getline|getchar|cin|Scanner|BufferedReader|readLine)\b/.test(src)
  }

  // Run Execution (uses pre-connected standby WebSocket for 0ms connect + auto-retry)
  const handleRun = (retryCount = 0) => {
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
    setAnalysisResult(null)

    // Fast path: run non-interactive (or pre-filled stdin) Python locally in browser via Pyodide WASM (~15ms)
    if (
      language === 'python' &&
      pyodideReadyRef.current &&
      pyodideWorkerRef.current &&
      (!codeDemandsInput(code) || preInputText.trim().length > 0)
    ) {
      setWsStatusText('Running in browser...')
      const w = pyodideWorkerRef.current
      const onWorkerMsg = (ev) => {
        const msg = ev.data
        if (msg?.type !== 'result') return
        w.removeEventListener('message', onWorkerMsg)
        setWsStatusText('')
        setIsTerminalRunning(false)
        setRunning(false)
        let out = msg.stdout || ''
        if (msg.stderr) out += (out ? '\n' : '') + msg.stderr
        setTerminalLogs(out)
        setRunResult(msg)
        if (msg.success) {
          actionsRef.current.fetchComplexity(code, language)
        }
      }
      w.addEventListener('message', onWorkerMsg)
      w.postMessage({ type: 'run', code, stdin: preInputText })
      return
    }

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
    let reusedStandby = false
    const standby = standbyWsRef.current
    if (standby && (standby.readyState === WebSocket.OPEN || standby.readyState === WebSocket.CONNECTING)) {
      ws = standby
      standbyWsRef.current = null
      reusedStandby = true
    } else {
      try {
        ws = new WebSocket(`${rawWsUrl}/ws/terminal`)
      } catch (_) {
        executeHttpFallback()
        return
      }
    }
    wsRef.current = ws

    let isConnected = false
    let gotAnyMessage = false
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
    }, 45000)

    const startPayload = () => {
      if (wsRef.current !== ws) return
      isConnected = true
      clearTimeout(wakeTimer)
      clearTimeout(fallbackTimer)
      setWsStatusText('Compiling & running...')
      ws.send(JSON.stringify({ type: 'start', code, language, stdin: preInputText, args: cliArgs }))
      // Warm next standby socket for subsequent runs
      setTimeout(() => warmStandbySocket(), 150)
      if (codeDemandsInput(code)) {
        inputRevealTimer = setTimeout(() => {
          if (wsRef.current === ws) setAwaitingInput(true)
        }, 900)
      }
    }

    ws.onopen = startPayload

    ws.onmessage = (event) => {
      if (wsRef.current !== ws) return
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === 'pong') return
        gotAnyMessage = true
        if (inputRevealTimer) {
          clearTimeout(inputRevealTimer)
          inputRevealTimer = null
        }
        if (codeDemandsInput(code)) {
          setAwaitingInput(true)
        }
        if (msg.type === 'stdout' || msg.type === 'stderr') {
          setWsStatusText('')
          const normalized = (msg.data || '').replace(/\r\n/g, '\n')
          setTerminalLogs((prev) => prev + normalized)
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
          if (msg.code === 0) {
            actionsRef.current.fetchComplexity(code, language)
          }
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
        if (retryCount < 1) {
          fallbackStarted = true
          setWsStatusText('Reconnecting to runner...')
          setTimeout(() => handleRun(retryCount + 1), 1200)
        } else {
          fallbackStarted = true
          executeHttpFallback()
        }
      }
    }

    ws.onclose = () => {
      clearTimeout(wakeTimer)
      clearTimeout(fallbackTimer)
      if (inputRevealTimer) clearTimeout(inputRevealTimer)
      if (wsRef.current !== ws) return
      if (!fallbackStarted) {
        if (!gotAnyMessage && retryCount < 1) {
          fallbackStarted = true
          setWsStatusText('Reconnecting to runner...')
          setTimeout(() => handleRun(retryCount + 1), 600)
          return
        }
        if (!gotAnyMessage) {
          fallbackStarted = true
          executeHttpFallback()
          return
        }
        setWsStatusText('')
        setIsTerminalRunning(false)
        setAwaitingInput(false)
        setRunning(false)
      }
    }

    if (reusedStandby && ws.readyState === WebSocket.OPEN) {
      startPayload()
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
        if (data.success) {
          fetchComplexity(code, language, true)
        }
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
    if (language === 'python' && pyodideWorkerRef.current && !wsRef.current) {
      try {
        pyodideWorkerRef.current.terminate()
      } catch (_) {}
      pyodideWorkerRef.current = null
      pyodideReadyRef.current = false
    }
    setWasStopped(true)
    setIsTerminalRunning(false)
    setAwaitingInput(false)
    setRunning(false)
  }

  const fetchComplexity = async (targetCode, targetLang, silent = false) => {
    if (!targetCode || !targetCode.trim()) return
    if (!silent) {
      setError('')
      setAnalyzing(true)
    }
    try {
      const response = await fetch(`${API_URL}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: targetCode, language: targetLang }),
      })
      const data = await response.json()
      if (!response.ok) {
        if (!silent) setError(data.detail || 'Analysis failed')
      } else {
        setAnalysisResult(data)
      }
    } catch (_) {
      if (!silent) setError('Could not reach backend analyzer.')
    } finally {
      if (!silent) setAnalyzing(false)
    }
  }

  const handleAnalyze = async () => {
    setBottomTab('output')
    setIsBottomCollapsed(false)
    await fetchComplexity(code, language, false)
  }

  const actionsRef = useRef({ handleRun: () => { }, handleAnalyze: () => { }, fetchComplexity: () => { } })
  actionsRef.current = { handleRun, handleAnalyze, fetchComplexity: (c, l) => fetchComplexity(c, l, true) }

  // Keyboard Shortcuts (capture phase so Monaco Editor doesn't swallow shortcuts)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        if (e.shiftKey) {
          actionsRef.current.handleAnalyze()
        } else {
          actionsRef.current.handleRun()
        }
      } else if (mod && e.key.toLowerCase() === 'p') {
        e.preventDefault()
        e.stopPropagation()
        setShowCommandPalette((prev) => !prev)
      } else if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault()
        e.stopPropagation()
        setShowSidebar((prev) => !prev)
      } else if (mod && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        e.stopPropagation()
        setIsBottomCollapsed((prev) => !prev)
      } else if (mod && e.key === '\\') {
        e.preventDefault()
        e.stopPropagation()
        setShowFlowchartPanel((prev) => !prev)
      } else if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        e.stopPropagation()
        setTerminalLogs('')
        setRunResult(null)
        setWasStopped(false)
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault()
        e.stopPropagation()
        setIsLight((prev) => !prev)
      } else if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        e.stopPropagation()
        handleCreateNewFile()
      } else if (mod && (e.key === '?' || (e.shiftKey && e.key === '/'))) {
        e.preventDefault()
        e.stopPropagation()
        setShowShortcutsModal((prev) => !prev)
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
        isLight={isLight}
        onToggleTheme={() => setIsLight((v) => !v)}
        onLaunchStudio={(preset) => {
          if (preset && preset.code) {
            const existing = files.find((f) => f.name === preset.name)
            if (existing) {
              setFiles((prev) => prev.map((f) => (f.id === existing.id ? { ...f, code: preset.code, language: preset.language, ext: preset.ext } : f)))
              setOpenTabIds((prev) => (prev.includes(existing.id) ? prev : [...prev, existing.id]))
              setActiveFileId(existing.id)
            } else {
              const newId = String(Date.now())
              const newFile = { id: newId, name: preset.name, language: preset.language, ext: preset.ext, code: preset.code }
              setFiles((prev) => [...prev, newFile])
              setOpenTabIds((prev) => [...prev, newId])
              setActiveFileId(newId)
            }
          }
          if (typeof window !== 'undefined') window.location.hash = 'studio'
          setCurrentView('compiler')
        }}
      />
    )
  }

  return (
    <div
      className={`h-screen w-screen flex flex-col overflow-hidden font-sans select-none ${isLight ? 'bg-[#fafaf8] text-stone-800' : 'bg-[#000000] text-zinc-200'}`}
      style={!isLight ? { backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)', backgroundSize: '20px 20px' } : undefined}
    >
      {/* 1. Top Navbar (Clean Matte Studio Bar) */}
      <header className={`h-11 border-b px-3.5 flex items-center justify-between text-xs shrink-0 z-30 ${isLight ? 'bg-white border-stone-200' : 'bg-[#050507] border-white/[0.08]'}`}>
        {/* Left: Brand */}
        <div className="flex items-center gap-3">
          <div
            onClick={() => {
              if (typeof window !== 'undefined') window.location.hash = ''
              setCurrentView('landing')
            }}
            className="flex items-center gap-2 font-bold text-sm cursor-pointer hover:opacity-85 transition group"
            title="Return to Home"
          >
            <img src="/icons/mark-v2.svg" alt="" className="w-5 h-5 rounded shadow-xs group-hover:scale-105 transition-transform" />
            <span className={`font-semibold tracking-tight ${isLight ? 'text-stone-900' : 'text-zinc-100'}`}>CodeLens</span>
          </div>
        </div>

        {/* Center: Command Palette Search Bar */}
        <div
          onClick={() => setShowCommandPalette(true)}
          className={`hidden md:flex items-center justify-between px-3 py-1.5 rounded-md border text-xs cursor-pointer w-72 lg:w-96 transition ${isLight ? 'bg-[#f6f6f2] hover:bg-[#efefe9] border-stone-200 text-stone-500' : 'bg-[#000000] hover:bg-[#111114] border-white/[0.1] text-zinc-400'
            }`}
        >
          <div className="flex items-center gap-2">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-70">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span className="truncate text-[11px]">Jump to action, language, or theme...</span>
          </div>
          <kbd className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${isLight ? 'bg-white border-stone-300 text-stone-700' : 'bg-[#0c0c0f] border-white/[0.12] text-zinc-300'}`}>
            {isMac ? '⌘ P' : 'Ctrl+P'}
          </kbd>
        </div>

        {/* Right: Actions & Theme Toggle */}
        <div className="flex items-center gap-2 text-xs">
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
            onClick={() => {
              setGithubError('')
              setShowGithubModal(true)
            }}
            className="p-2 text-zinc-500 hover:text-zinc-200 transition cursor-pointer"
            title="Connect with GitHub"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
          </button>
        </aside>

        {/* B. Cursor-Resizable Files Explorer Sidebar */}
        {showSidebar && (
          <div className="flex shrink-0">
            <aside
              style={{ width: sidebarWidth }}
              className={`flex flex-col shrink-0 text-xs select-none ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#050507] border-white/[0.08]'}`}
            >
              {/* Sidebar Title & Monochrome White Icons */}
              <div className="relative flex items-center justify-between px-3 py-2 border-b border-inherit text-[11px] font-mono font-semibold tracking-wider text-zinc-400">
                <span>FILES</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCreateNewFile}
                    className={`transition cursor-pointer p-0.5 rounded ${isLight ? 'text-stone-600 hover:text-stone-900' : 'text-zinc-300 hover:text-white'}`}
                    title="New File (Alt+N)"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="12" y1="18" x2="12" y2="12" />
                      <line x1="9" y1="15" x2="15" y2="15" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setShowFolderMenu((v) => !v)}
                    className={`transition cursor-pointer p-0.5 rounded ${isLight ? 'text-stone-600 hover:text-stone-900' : 'text-zinc-300 hover:text-white'}`}
                    title={`Create Folder or Open from ${isMac ? 'Finder' : 'File Manager'}`}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                      <line x1="12" y1="11" x2="12" y2="17" />
                      <line x1="9" y1="14" x2="15" y2="14" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setShowSidebar(false)}
                    className="text-zinc-500 hover:text-zinc-300 transition cursor-pointer p-0.5"
                    title="Hide Sidebar"
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                {showFolderMenu && (
                  <div
                    className={`absolute left-2 top-8 z-50 w-48 rounded-md border shadow-xl py-1 text-[11px] font-mono ${
                      isLight ? 'bg-white border-stone-200 text-stone-800' : 'bg-[#09090b] border-zinc-800 text-zinc-200'
                    }`}
                  >
                    <button
                      onClick={handleCreateFolder}
                      className="w-full text-left px-3 py-1.5 hover:bg-white/[0.08] flex items-center gap-2 cursor-pointer"
                    >
                      <span>+ Create Folder</span>
                    </button>
                    <button
                      onClick={handleOpenLocalFolder}
                      className="w-full text-left px-3 py-1.5 hover:bg-white/[0.08] flex items-center gap-2 cursor-pointer"
                    >
                      <span>Open from {isMac ? 'Finder' : 'File Manager'}</span>
                    </button>
                  </div>
                )}

                <input
                  ref={folderInputRef}
                  type="file"
                  webkitdirectory=""
                  directory=""
                  multiple
                  className="hidden"
                  onChange={handleFolderInputChange}
                />
              </div>

              {/* Folders & File List (Clean White/Monochrome Icons) */}
              <div className="flex-1 overflow-y-auto py-1 font-mono text-xs">
                {folders.map((folder) => (
                  <div
                    key={folder}
                    className="px-3 py-1.5 flex items-center justify-between text-zinc-300 hover:bg-white/5 group"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={isLight ? 'text-stone-600 shrink-0' : 'text-zinc-200 shrink-0'}>
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                      </svg>
                      <span className="truncate">{folder}</span>
                    </div>
                    <button
                      onClick={() => setFolders((prev) => prev.filter((d) => d !== folder))}
                      className="opacity-0 group-hover:opacity-100 hover:text-rose-400 transition text-[10px] px-1 cursor-pointer"
                      title="Delete folder"
                    >
                      ✕
                    </button>
                  </div>
                ))}

                {files.map((f) => {
                  const isActive = f.id === activeFileId
                  return (
                    <div
                      key={f.id}
                      onClick={() => handleSelectFile(f)}
                      className={`px-3 py-1.5 flex items-center justify-between cursor-pointer group transition relative ${isActive
                        ? isLight
                          ? 'bg-slate-200 text-slate-900 font-semibold'
                          : 'bg-white/[0.08] text-white font-medium'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                        }`}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-0 bottom-0 w-0.5" style={{ backgroundColor: activePalette.accent }} />
                      )}
                      <div className="flex items-center gap-2 truncate">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={isLight ? 'text-stone-600 shrink-0' : 'text-zinc-200 shrink-0'}>
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                        </svg>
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
            {/* Cursor-Adjustable Sidebar Splitter */}
            <div
              onMouseDown={handleSidebarResizeStart}
              title="Drag to resize sidebar"
              className={`w-1 cursor-ew-resize shrink-0 transition-colors ${isLight ? 'bg-stone-200 hover:bg-stone-400' : 'bg-white/[0.08] hover:bg-white/30'}`}
            />
          </div>
        )}

        {/* C. Center Editor & Bottom Panel */}
        <div className={`flex-1 flex flex-col overflow-hidden min-w-0 ${isLight ? 'bg-white' : 'bg-[#000000]'}`}>
          {/* Editor Header Tab Bar */}
          <div className={`h-9 border-b flex items-center justify-between px-2.5 shrink-0 text-xs ${isLight ? 'bg-[#f4f4f0] border-stone-200' : 'bg-[#050507] border-white/[0.08]'}`}>
            {/* Open Editor Tabs (Clicking ✕ removes tab from upper bar) */}
            <div className="flex items-center gap-1 overflow-x-auto">
              {openTabs.map((tab) => {
                const isTabActive = tab.id === activeFileId
                return (
                  <div
                    key={tab.id}
                    onClick={() => setActiveFileId(tab.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 border-t-2 font-mono text-xs cursor-pointer shrink-0 transition ${
                      isTabActive
                        ? isLight
                          ? 'bg-white text-stone-900 font-semibold'
                          : 'bg-[#000000] text-zinc-100'
                        : isLight
                        ? 'text-stone-500 hover:bg-stone-200/60 border-transparent'
                        : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04] border-transparent'
                    }`}
                    style={{ borderTopColor: isTabActive ? activePalette.accent : 'transparent' }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={isLight ? 'text-stone-600' : 'text-zinc-200'}>
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    <span>{tab.name}</span>
                    <span
                      onClick={(e) => handleCloseTab(tab.id, e)}
                      className="text-zinc-500 hover:text-zinc-300 ml-1 text-[10px] cursor-pointer"
                      title="Close tab"
                    >
                      ✕
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Right Tools: Flowchart, Analyze, Share, Capture, Focus */}
            <div className={`flex items-center gap-2 text-xs font-sans ${isLight ? 'text-stone-600' : 'text-zinc-400'}`}>
              <button
                onClick={() => setShowFlowchartPanel((prev) => !prev)}
                className={`transition cursor-pointer text-xs flex items-center gap-1.5 px-2 py-1 rounded-md ${
                  showFlowchartPanel
                    ? isLight ? 'text-stone-900 font-medium bg-stone-200/60' : 'text-white font-medium bg-white/[0.08]'
                    : isLight ? 'hover:bg-stone-200/70 hover:text-stone-900' : 'hover:bg-white/[0.05] hover:text-white'
                }`}
                title={`Toggle Flowchart (${isMac ? '⌘ \\' : 'Ctrl+\\'})`}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="5" rx="1.5" />
                  <rect x="14" y="16" width="7" height="5" rx="1.5" />
                  <path d="M6.5 8v4a2 2 0 0 0 2 2h7a2 2 0 0 1 2 2" />
                </svg>
                <span>Flowchart</span>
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
                  className="h-8 flex items-center gap-1.5 font-medium text-white cursor-pointer text-xs relative"
                >
                  <span>Terminal</span>
                  {!isBottomCollapsed && (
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
                    setAnalysisResult(null)
                    setError('')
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

            {/* Waiting for input + End input bar (shown only while awaiting interactive stdin) */}
            {!isBottomCollapsed && bottomTab === 'output' && isTerminalRunning && awaitingInput && (
              <div className="h-7 px-3 border-b border-zinc-800/80 flex items-center gap-4 text-[11px] font-mono text-zinc-400 shrink-0 bg-[#050507]">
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
                    {/* Complexity shown right inside Terminal after run/analyze */}
                    {!isTerminalRunning && (analyzing || analysisResult || error) && (
                      <div className="mt-3 pt-2.5 border-t border-zinc-800/80 space-y-1.5 text-xs font-mono">
                        {analyzing ? (
                          <p className="text-zinc-400">Analyzing complexity...</p>
                        ) : error ? (
                          <p className="text-rose-400">{error}</p>
                        ) : analysisResult ? (
                          <>
                            <div className="flex flex-wrap items-center gap-5">
                              <span className="text-zinc-400">
                                Time: <span className="text-emerald-400 font-semibold">{analysisResult.estimated_time_complexity}</span>
                              </span>
                              <span className="text-zinc-400">
                                Space: <span className="text-zinc-200 font-semibold">{analysisResult.estimated_space_complexity}</span>
                              </span>
                            </div>
                            {analysisResult.explanation && (
                              <p className="text-zinc-400 text-[11px] leading-relaxed">{analysisResult.explanation}</p>
                            )}
                            {analysisResult.bottlenecks && analysisResult.bottlenecks.length > 0 && (
                              <div className="space-y-0.5">
                                {analysisResult.bottlenecks.map((b, idx) => (
                                  <div key={idx} className="text-[11px] text-amber-300/90">
                                    Line {b.line}: {b.reason || b.construct || JSON.stringify(b)}
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        ) : null}
                      </div>
                    )}
                    <div ref={terminalBottomRef} />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Bottom Status Bar (VS Code Style) */}
      <footer className={`h-6 border-t px-3 flex items-center justify-between text-[11px] font-mono shrink-0 select-none ${isLight ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-[#050507] border-white/[0.08] text-zinc-400'
        }`}>
        <div className="flex items-center gap-3">
          <span className="font-semibold" style={{ color: activePalette.accent }}>{currentLangConfig.label}</span>
          <span>Ln {cursorPos.line}, Col {cursorPos.col}</span>
          <span>Spaces: 4</span>
          <span>UTF-8</span>
        </div>

        <button
          onClick={() => setShowCommandPalette(true)}
          className="flex items-center gap-1.5 hover:text-white transition cursor-pointer"
          title="Click to switch color theme"
        >
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: activePalette.accent }} />
          <span>{isLight ? 'Light' : 'Dark'} · {activePalette.name}</span>
        </button>
      </footer>

      {/* Shortcuts Modal (12 Mac & Windows/Linux Shortcuts) */}
      {showShortcutsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4" onClick={() => setShowShortcutsModal(false)}>
          <div className="bg-[#09090b] border border-zinc-800 rounded-lg max-w-md w-full p-4 text-xs text-zinc-200 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-2.5 border-b border-zinc-800 font-bold text-sm">
              <span>Keyboard Shortcuts ({isMac ? 'macOS' : 'Windows / Linux'})</span>
              <button onClick={() => setShowShortcutsModal(false)} className="hover:text-white cursor-pointer">✕</button>
            </div>
            <div className="py-2.5 space-y-1 font-mono max-h-[65vh] overflow-y-auto">
              {[
                { label: 'Run Code', mac: '⌘ Enter', win: 'Ctrl+Enter', fn: () => handleRun() },
                { label: 'Analyze Complexity', mac: '⇧ ⌘ Enter', win: 'Ctrl+Shift+Enter', fn: () => handleAnalyze() },
                { label: 'Command Palette', mac: '⌘ P', win: 'Ctrl+P', fn: () => setShowCommandPalette(true) },
                { label: 'Toggle Line Comment', mac: '⌘ /', win: 'Ctrl+/', fn: () => { editorRef.current?.focus(); editorRef.current?.getAction('editor.action.commentLine')?.run() } },
                { label: 'Toggle Block Comment', mac: '⇧ ⌥ A', win: 'Shift+Alt+A', fn: () => { editorRef.current?.focus(); editorRef.current?.getAction('editor.action.blockComment')?.run() } },
                { label: 'New File', mac: '⌥ N', win: 'Alt+N', fn: () => handleCreateNewFile() },
                { label: 'Toggle Sidebar', mac: '⌘ B', win: 'Ctrl+B', fn: () => setShowSidebar((v) => !v) },
                { label: 'Toggle Terminal', mac: '⌘ J', win: 'Ctrl+J', fn: () => setIsBottomCollapsed((v) => !v) },
                { label: 'Toggle Flowchart', mac: '⌘ \\', win: 'Ctrl+\\', fn: () => setShowFlowchartPanel((v) => !v) },
                { label: 'Clear Terminal', mac: '⌘ K', win: 'Ctrl+K', fn: () => { setTerminalLogs(''); setRunResult(null); setWasStopped(false) } },
                { label: 'Switch Dark / Light Mode', mac: '⇧ ⌘ L', win: 'Ctrl+Shift+L', fn: () => setIsLight((v) => !v) },
                { label: 'Keyboard Shortcuts', mac: '⌘ ?', win: 'Ctrl+?', fn: () => setShowShortcutsModal(true) },
              ].map((s) => (
                <div
                  key={s.label}
                  onClick={() => { setShowShortcutsModal(false); setTimeout(s.fn, 30) }}
                  className="flex justify-between items-center px-2 py-1.5 rounded hover:bg-white/[0.06] cursor-pointer"
                >
                  <span>{s.label}</span>
                  <kbd className="bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-700 text-zinc-200">
                    {isMac ? s.mac : s.win}
                  </kbd>
                </div>
              ))}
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

      {/* Connect with GitHub Modal */}
      {showGithubModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
          onClick={() => setShowGithubModal(false)}
        >
          <div
            className="bg-[#09090b] border border-zinc-800 rounded-lg max-w-md w-full p-4 text-xs text-zinc-200 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800 font-bold text-sm">
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                </svg>
                <span>Connect with GitHub</span>
              </div>
              <button onClick={() => setShowGithubModal(false)} className="hover:text-white cursor-pointer">✕</button>
            </div>

            <p className="text-zinc-400 leading-relaxed">
              Import <code className="text-zinc-200">.c</code>, <code className="text-zinc-200">.cpp</code>, <code className="text-zinc-200">.py</code>, or <code className="text-zinc-200">.java</code> files from any public GitHub repository into your workspace.
            </p>

            <form onSubmit={handleImportGithubRepo} className="space-y-2.5">
              <input
                type="text"
                autoFocus
                value={githubRepoInput}
                onChange={(e) => setGithubRepoInput(e.target.value)}
                placeholder="owner/repo or https://github.com/owner/repo"
                className="w-full bg-black border border-zinc-700 rounded px-2.5 py-1.5 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
              />
              {githubError && <p className="text-rose-400 text-[11px] font-mono">{githubError}</p>}
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowGithubModal(false)}
                  className="px-3 py-1.5 rounded border border-zinc-700 text-zinc-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={githubLoading}
                  className="px-3.5 py-1.5 rounded bg-zinc-100 hover:bg-white text-black font-semibold cursor-pointer disabled:opacity-50"
                >
                  {githubLoading ? 'Loading...' : 'Load Repo Files'}
                </button>
              </div>
            </form>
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
