import React, { useState, useEffect, useRef } from 'react'
import './codelens-crafted.css'

function PurpleMeshNetwork() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    const count = Math.min(72, Math.max(32, Math.floor((width * height) / 22000)))
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.4 + 0.9,
    }))

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        a.x += a.vx
        a.y += a.vy
        if (a.x < 0 || a.x > width) a.vx *= -1
        if (a.y < 0 || a.y > height) a.vy *= -1

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.hypot(dx, dy)
          if (dist < 155) {
            const alpha = (1 - dist / 155) * 0.24
            ctx.strokeStyle = `rgba(168, 85, 247, ${alpha.toFixed(3)})`
            ctx.lineWidth = 0.85
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }

        ctx.fillStyle = 'rgba(192, 132, 252, 0.65)'
        ctx.beginPath()
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2)
        ctx.fill()
      }
      animId = requestAnimationFrame(draw)
    }

    draw()
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  )
}

export default function LandingPage({ onLaunchStudio }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('codeeditor:about-scheme')
      if (saved === 'light' || saved === 'dark') return saved
    }
    return 'dark'
  })

  const isDark = theme === 'dark'

  // Selected language in Interactive Workbench: 'py', 'c', or 'cpp'
  const [selectedLang, setSelectedLang] = useState('py')

  // Step in the execution stage: 0 to 19
  const [stepIdx, setStepIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  // Interactive Complexity Demo State
  const [activeComplexityExample, setActiveComplexityExample] = useState(0)

  // Interactive Theme Preview Palette
  const [previewPalette, setPreviewPalette] = useState('amethyst')

  const PALETTES = {
    amethyst: {
      id: 'amethyst',
      name: 'Amethyst Mesh',
      desc: 'Pure pitch-black with neon purple execution highlights',
      accent: '#a855f7',
      bg: '#000000',
      surface: '#0a0910',
      border: '#2e1f47',
      text: '#f5f3ff',
      muted: '#a78bfa',
      keyword: '#c084fc',
      activeLine: 'rgba(168, 85, 247, 0.18)',
    },
    signal: {
      id: 'signal',
      name: 'Violet Pro',
      desc: 'High-contrast studio dark with deep violet accents',
      accent: '#8b5cf6',
      bg: '#0d0b14',
      surface: '#141122',
      border: '#2d2548',
      text: '#eff1f5',
      muted: '#9ca3af',
      keyword: '#f472b6',
      activeLine: 'rgba(139, 92, 246, 0.18)',
    },
    obsidian: {
      id: 'obsidian',
      name: 'Obsidian Jet',
      desc: 'OLED pitch-black with cyan syntax markers',
      accent: '#06b6d4',
      bg: '#000000',
      surface: '#090a0d',
      border: '#222633',
      text: '#f8fafc',
      muted: '#94a3b8',
      keyword: '#38bdf8',
      activeLine: 'rgba(6, 182, 212, 0.16)',
    },
    emerald: {
      id: 'emerald',
      name: 'Emerald Matrix',
      desc: 'Cybernetic dark with vivid emerald execution flow',
      accent: '#10b981',
      bg: '#06130e',
      surface: '#0c221a',
      border: '#1f4938',
      text: '#ecfdf5',
      muted: '#6ee7b7',
      keyword: '#34d399',
      activeLine: 'rgba(16, 185, 129, 0.16)',
    },
    rose: {
      id: 'rose',
      name: 'Synthwave Rose',
      desc: 'Midnight violet with vibrant neon rose controls',
      accent: '#f43f5e',
      bg: '#0f0c15',
      surface: '#191424',
      border: '#372c4f',
      text: '#fdf2f8',
      muted: '#f9a8d4',
      keyword: '#fb7185',
      activeLine: 'rgba(244, 63, 94, 0.16)',
    },
    amber: {
      id: 'amber',
      name: 'Amber Glow',
      desc: 'Monochrome terminal warm amber phosphors',
      accent: '#f59e0b',
      bg: '#100c08',
      surface: '#1b140c',
      border: '#42311f',
      text: '#fffbeb',
      muted: '#fcd34d',
      keyword: '#fbbf24',
      activeLine: 'rgba(245, 158, 11, 0.16)',
    },
  }

  const LANGS = {
    py: {
      id: 'py',
      file: 'peak_finder.py',
      name: 'Python',
      lines: [
        { num: 1, code: 'best = 0', node: 'init' },
        { num: 2, code: 'for x in [42, 87, 65]:', node: 'loop' },
        { num: 3, code: '    if x > best:', node: 'test' },
        { num: 4, code: '        best = x', node: 'update' },
        { num: 5, code: 'print(best)', node: 'out' },
      ],
    },
    c: {
      id: 'c',
      file: 'peak_finder.c',
      name: 'C',
      lines: [
        { num: 1, code: '#include <stdio.h>', node: null },
        { num: 2, code: 'int main(void) {', node: null },
        { num: 3, code: '    int arr[] = {42, 87, 65};', node: null },
        { num: 4, code: '    int best = 0;', node: 'init' },
        { num: 5, code: '    for (int i = 0; i < 3; i++) {', node: 'loop' },
        { num: 6, code: '        if (arr[i] > best)', node: 'test' },
        { num: 7, code: '            best = arr[i];', node: 'update' },
        { num: 8, code: '    printf("%d\\n", best);', node: 'out' },
        { num: 9, code: '    return 0;', node: null },
        { num: 10, code: '}', node: null },
      ],
    },
    cpp: {
      id: 'cpp',
      file: 'peak_finder.cpp',
      name: 'C++',
      lines: [
        { num: 1, code: '#include <iostream>', node: null },
        { num: 2, code: 'int main() {', node: null },
        { num: 3, code: '    int arr[] = {42, 87, 65};', node: null },
        { num: 4, code: '    int best = 0;', node: 'init' },
        { num: 5, code: '    for (int x : arr) {', node: 'loop' },
        { num: 6, code: '        if (x > best)', node: 'test' },
        { num: 7, code: '            best = x;', node: 'update' },
        { num: 8, code: "    std::cout << best << '\\n';", node: 'out' },
        { num: 9, code: '    return 0;', node: null },
        { num: 10, code: '}', node: null },
      ],
    },
  }

  const STEPS = [
    { id: 'start', best: 0, say: 'Start. Program initialized.' },
    { id: 'init', best: 0, say: 'best = 0' },
    { id: 'loop', x: 42, best: 0, say: 'loop: x = 42' },
    { id: 'test', x: 42, best: 0, say: '42 > 0 is true -> update best' },
    { id: 'update', x: 42, best: 42, say: 'best = 42' },
    { id: 'loop', x: 87, best: 42, say: 'loop: x = 87' },
    { id: 'test', x: 87, best: 42, say: '87 > 42 is true -> update best' },
    { id: 'update', x: 87, best: 87, say: 'best = 87' },
    { id: 'loop', x: 65, best: 87, say: 'loop: x = 65' },
    { id: 'test', x: 65, best: 87, say: '65 > 87 is false -> skip' },
    { id: 'loop', best: 87, done: true, say: 'loop finished -> exit loop' },
    { id: 'out', best: 87, say: 'prints 87 to stdout' },
    { id: 'end', best: 87, say: 'Exited with code 0' },
  ]

  const currentStep = STEPS[stepIdx] || STEPS[0]

  const counts = {}
  const takenEdges = new Set()
  for (let i = 0; i <= stepIdx; i++) {
    const s = STEPS[i]
    counts[s.id] = (counts[s.id] || 0) + 1
    if (i > 0) {
      takenEdges.add(`${STEPS[i - 1].id}>${s.id}`)
    }
  }

  useEffect(() => {
    if (!isPlaying) return
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= STEPS.length - 1) {
          setIsPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, 450)
    return () => clearInterval(timer)
  }, [isPlaying])

  useEffect(() => {
    localStorage.setItem('codeeditor:about-scheme', theme)
  }, [theme])

  const NODES = {
    start: { id: 'start', cx: 245, cy: 24, w: 96, h: 32, type: 'term', label: 'Start' },
    init: { id: 'init', cx: 245, cy: 84, w: 140, h: 38, type: 'proc', label: selectedLang === 'py' ? 'best = 0' : 'int best = 0;' },
    loop: { id: 'loop', cx: 245, cy: 154, w: 196, h: 42, type: 'loop', label: selectedLang === 'py' ? 'for x in [42, 87, 65]:' : selectedLang === 'c' ? 'for (int i=0; i<3; i++)' : 'for (int x : arr)' },
    test: { id: 'test', cx: 245, cy: 248, w: 164, h: 86, type: 'dec', label: selectedLang === 'py' ? 'if x > best:' : selectedLang === 'c' ? 'if (arr[i] > best)' : 'if (x > best)' },
    update: { id: 'update', cx: 245, cy: 342, w: 140, h: 38, type: 'proc', label: selectedLang === 'py' ? 'best = x' : selectedLang === 'c' ? 'best = arr[i];' : 'best = x;' },
    out: { id: 'out', cx: 245, cy: 460, w: 148, h: 38, type: 'io', label: selectedLang === 'py' ? 'print(best)' : 'printf("%d", best);' },
    end: { id: 'end', cx: 245, cy: 524, w: 96, h: 32, type: 'term', label: 'Stop' },
  }

  const COMPLEXITY_EXAMPLES = [
    {
      id: 'bs',
      title: 'Binary Search',
      lang: 'C++',
      file: 'binary_search.cpp',
      time: 'O(log n)',
      space: 'O(1)',
      spectrumIdx: 1,
      insight: 'Logarithmic step halving detected at mid calculation. Zero auxiliary data structures.',
      code: `// Binary Search in C++ (GCC 13.2)
int binarySearch(int arr[], int n, int target) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2; // O(log n) halving
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    },
    {
      id: 'ms',
      title: 'Merge Sort',
      lang: 'Python',
      file: 'merge_sort.py',
      time: 'O(n log n)',
      space: 'O(n)',
      spectrumIdx: 3,
      insight: 'Divide-and-conquer recursion tree of depth log n with linear merge allocations.',
      code: `# Merge Sort in Python 3.12
def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])    # log n recursion
    right = merge_sort(arr[mid:])
    return merge(left, right)       # O(n) auxiliary merge`,
    },
    {
      id: 'bubble',
      title: 'Matrix Traversal',
      lang: 'C',
      file: 'matrix_scan.c',
      time: 'O(n²)',
      space: 'O(1)',
      spectrumIdx: 4,
      insight: 'Nested iteration detected: Outer loop bounded by N, inner loop bounded by M.',
      code: `// 2D Matrix Scan in C (GCC 13.2)
void scanMatrix(int mat[N][N], int n) {
    for (int i = 0; i < n; i++) {       // Outer loop: O(n)
        for (int j = 0; j < n; j++) {   // Inner loop: O(n) -> Bottleneck!
            process(mat[i][j]);
        }
    }
}`,
    },
    {
      id: 'fib',
      title: 'Fibonacci Recursion',
      lang: 'Java',
      file: 'Fibonacci.java',
      time: 'O(2^n)',
      space: 'O(n)',
      spectrumIdx: 5,
      insight: 'Unmemoized branching recursion: 2 calls per frame generate exponential tree depth.',
      code: `// Naive Recursive Fibonacci in Java 21
public static int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2); // 2^n binary call branching
}`,
    },
  ]

  const curEx = COMPLEXITY_EXAMPLES[activeComplexityExample]

  const SPECTRUM_ITEMS = [
    { label: 'O(1)', color: '#10b981' },
    { label: 'O(log n)', color: '#06b6d4' },
    { label: 'O(n)', color: '#a855f7' },
    { label: 'O(n log n)', color: '#8b5cf6' },
    { label: 'O(n²)', color: '#f59e0b' },
    { label: 'O(2^n)', color: '#ef4444' },
  ]

  const CAPABILITIES = [
    {
      tag: '01 · SANDBOX',
      title: 'Multi-Language Execution',
      desc: 'Compile and run Python 3.12, C (GCC 13), C++ 20, and Java 21 in sub-second runs with custom STDIN streams—zero local setup.',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      ),
    },
    {
      tag: '02 · FLOWCHART MAKER',
      title: 'Live AST Flowchart Canvas',
      desc: 'Every function, loop, and conditional branch renders into standard flowchart geometry beside your code—hexagons, diamonds, and I/O blocks.',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="16" width="7" height="5" rx="1.5" />
          <path d="M6.5 8v4a2 2 0 0 0 2 2h7a2 2 0 0 1 2 2" />
        </svg>
      ),
    },
    {
      tag: '03 · COMPLEXITY',
      title: 'Static Time & Space Big-O',
      desc: 'Inspects Python AST and Tree-Sitter syntax trees to compute asymptotic Big-O bounds (O(1) to O(2ⁿ)) and flag nested-loop bottlenecks.',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      ),
    },
    {
      tag: '04 · WORKSPACE',
      title: 'Adaptive Dark & Light Studio',
      desc: 'Built on Monaco Editor with local file persistence, keyboard-first Command Palette (⌘P / Ctrl+P), and responsive desktop & mobile controls.',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <line x1="9" y1="4" x2="9" y2="20" />
        </svg>
      ),
    },
  ]

  const activePal = PALETTES[previewPalette]

  return (
    <div className={`cl-landing relative min-h-screen transition-colors duration-200 ${isDark ? 'bg-[#000000] text-zinc-100' : 'bg-[#fafaf8] text-stone-900'}`}>
      {isDark && (
        <>
          <PurpleMeshNetwork />
          <div className="cl-mesh-glow fixed inset-0 pointer-events-none z-0" aria-hidden="true" />
        </>
      )}
      {/* Top Sticky Navigation */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-md ${isDark ? 'bg-[#000000]/80 border-purple-500/20' : 'bg-[#fafaf8]/85 border-stone-200'}`}>
        <div className="max-w-6xl mx-auto px-5 h-15 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onLaunchStudio}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <img src="/icons/mark-v2.svg" width="24" height="24" alt="CodeLens logo" className="rounded-md group-hover:scale-105 transition-transform" />
            <span className="font-bold text-[15px] tracking-tight">CodeLens</span>
          </button>

          <nav className={`hidden md:flex items-center gap-6 text-xs cl-mono ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
            <a href="#workbench" className={`transition ${isDark ? 'hover:text-white' : 'hover:text-stone-950'}`}>workbench</a>
            <a href="#capabilities" className={`transition ${isDark ? 'hover:text-white' : 'hover:text-stone-950'}`}>capabilities</a>
            <a href="#complexity" className={`transition ${isDark ? 'hover:text-white' : 'hover:text-stone-950'}`}>complexity</a>
            <a href="#themes" className={`transition ${isDark ? 'hover:text-white' : 'hover:text-stone-950'}`}>themes</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className={`p-2 rounded-lg border cursor-pointer transition ${
                isDark ? 'border-purple-500/25 bg-[#0a0910] hover:bg-purple-500/15 text-zinc-300' : 'border-stone-200 bg-white hover:bg-stone-100 text-stone-700'
              }`}
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              {isDark ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5" />
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={onLaunchStudio}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold cursor-pointer transition shadow-xs border border-purple-400/25"
            >
              Launch Studio →
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-5">
        {/* 1. Centered Editorial Hero */}
        <section className="pt-7 pb-6 text-center max-w-3xl mx-auto space-y-3.5">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] cl-mono border ${
            isDark ? 'bg-[#0a0910] border-purple-500/30 text-purple-300' : 'bg-white border-stone-200 text-purple-700'
          }`}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>PYTHON · C · C++ · JAVA // LIVE AST FLOWCHART</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-[42px] font-bold tracking-[-0.035em] leading-[1.08]">
            Write code. Watch its logic{' '}
            <span className="text-purple-400">unfold</span> in real time.
          </h1>

          <p className={`text-sm sm:text-[15px] leading-relaxed max-w-2xl mx-auto ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
            Write Python, C, C++, or Java—see your control flow drawn as a live flowchart beside the editor, trace every branch, and inspect Time &amp; Space complexity before you submit.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onLaunchStudio}
              className="px-5 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold cursor-pointer transition shadow-sm border border-purple-400/25 flex items-center gap-2"
            >
              <span>Launch Studio</span>
              <span>→</span>
            </button>
            <a
              href="#workbench"
              className={`px-5 py-2.5 rounded-lg text-sm font-medium border transition ${
                isDark ? 'bg-[#0a0910] border-purple-500/25 hover:border-purple-400/50 text-zinc-200' : 'bg-white border-stone-200 hover:border-stone-300 text-stone-800'
              }`}
            >
              Try Interactive Flowchart
            </a>
          </div>
        </section>

        {/* 2. Full-Width Interactive Workbench (Code + Live Flowchart Maker + Step Controls) */}
        <section id="workbench" className="pb-14">
          <div className={`rounded-xl overflow-hidden ${isDark ? 'cl-panel-dark' : 'cl-panel-light'}`}>
            {/* Workbench Top Toolbar */}
            <div className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 ${isDark ? 'bg-[#0a0910] border-purple-500/20' : 'bg-[#f4f4f0] border-stone-200'}`}>
              {/* Language Switcher Pills */}
              <div className="flex items-center gap-1.5">
                {['py', 'c', 'cpp'].map((langKey) => {
                  const active = selectedLang === langKey
                  return (
                    <button
                      key={langKey}
                      type="button"
                      onClick={() => {
                        setSelectedLang(langKey)
                        setStepIdx(0)
                        setIsPlaying(false)
                      }}
                      className={`px-3 py-1 rounded-md text-xs cl-mono cursor-pointer transition border ${
                        active
                          ? 'bg-purple-600 text-white border-purple-500 font-semibold'
                          : isDark
                          ? 'bg-[#000000] text-zinc-400 border-purple-500/20 hover:text-zinc-200'
                          : 'bg-white text-stone-600 border-stone-200 hover:text-stone-900'
                      }`}
                    >
                      {LANGS[langKey].file}
                    </button>
                  )
                })}
              </div>

              {/* Execution Step Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (stepIdx >= STEPS.length - 1) {
                      setStepIdx(0)
                      setIsPlaying(true)
                    } else {
                      setIsPlaying(!isPlaying)
                    }
                  }}
                  className="px-3.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer transition flex items-center gap-1.5"
                >
                  <span>{isPlaying ? 'Pause' : stepIdx >= STEPS.length - 1 ? 'Run Again' : 'Run Trace'}</span>
                </button>

                <button
                  type="button"
                  disabled={stepIdx <= 0}
                  onClick={() => {
                    setIsPlaying(false)
                    setStepIdx((p) => Math.max(0, p - 1))
                  }}
                  className={`px-2.5 py-1 rounded-md border text-xs cl-mono cursor-pointer disabled:opacity-40 transition ${
                    isDark ? 'border-purple-500/25 bg-[#000000] hover:bg-purple-500/15' : 'border-stone-200 bg-white hover:bg-stone-100'
                  }`}
                  title="Step Back"
                >
                  ←
                </button>

                <button
                  type="button"
                  disabled={stepIdx >= STEPS.length - 1}
                  onClick={() => {
                    setIsPlaying(false)
                    setStepIdx((p) => Math.min(STEPS.length - 1, p + 1))
                  }}
                  className={`px-2.5 py-1 rounded-md border text-xs cl-mono cursor-pointer disabled:opacity-40 transition ${
                    isDark ? 'border-purple-500/25 bg-[#000000] hover:bg-purple-500/15' : 'border-stone-200 bg-white hover:bg-stone-100'
                  }`}
                  title="Step Forward"
                >
                  →
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStepIdx(0)
                    setIsPlaying(true)
                  }}
                  className={`px-2.5 py-1 rounded-md border text-xs cl-mono cursor-pointer transition ${
                    isDark ? 'border-white/[0.1] bg-[#0b0d11] hover:bg-white/[0.06]' : 'border-stone-200 bg-white hover:bg-stone-100'
                  }`}
                >
                  Replay
                </button>
              </div>
            </div>

            {/* 2-Column Interactive Split: Code & Output (Left) + Flowchart Maker (Right) */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left: Code + Console Output */}
              <div className={`md:col-span-5 flex flex-col justify-between border-b md:border-b-0 md:border-r ${isDark ? 'border-purple-500/20 bg-[#040308]' : 'border-stone-200 bg-white'}`}>
                <div className="p-3.5 space-y-1 cl-mono text-[12.5px] leading-5 overflow-x-auto">
                  {LANGS[selectedLang].lines.map((ln) => {
                    const isLineActive = ln.node === currentStep.id
                    const hitCount = ln.node ? counts[ln.node] || 0 : 0
                    return (
                      <div
                        key={ln.num}
                        className={`flex items-center justify-between px-2.5 py-0.5 rounded transition-colors ${
                          isLineActive
                            ? isDark
                              ? 'bg-purple-500/20 text-white'
                              : 'bg-purple-50 text-purple-950'
                            : isDark
                            ? 'text-zinc-300'
                            : 'text-stone-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 whitespace-pre">
                          <span className={`w-4 text-right text-[11px] select-none ${isDark ? 'text-zinc-600' : 'text-stone-400'}`}>
                            {ln.num}
                          </span>
                          <span>{ln.code}</span>
                        </div>
                        {hitCount > 0 && (
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                            isDark ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-700'
                          }`}>
                            ×{hitCount}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Output & Step Readout */}
                <div className={`p-3.5 border-t space-y-1.5 ${isDark ? 'border-purple-500/20 bg-[#000000]' : 'border-stone-200 bg-[#fafaf8]'}`}>
                  <div className="flex items-center justify-between text-[11px] cl-mono">
                    <span className={isDark ? 'text-zinc-500' : 'text-stone-500'}>STDOUT</span>
                    <span className={isDark ? 'text-zinc-400' : 'text-stone-600'}>
                      step <b>{String(stepIdx).padStart(2, '0')}</b>/{STEPS.length - 1}
                    </span>
                  </div>
                  <div className="cl-mono text-sm">
                    {stepIdx >= STEPS.length - 2 ? (
                      <span className="text-emerald-500 font-semibold">87</span>
                    ) : (
                      <span className={isDark ? 'text-zinc-600' : 'text-stone-400'}>awaiting execution...</span>
                    )}
                  </div>
                  <p className={`text-xs cl-mono pt-1 ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>
                    {currentStep.say}
                  </p>
                </div>
              </div>

              {/* Right: Drafting-Board SVG Flowchart Canvas */}
              <div className={`md:col-span-7 p-3 flex items-center justify-center ${isDark ? 'cl-drafting-dark' : 'cl-drafting-light'}`}>
                <svg className="w-full max-w-[380px] max-h-[395px] h-auto" viewBox="0 0 490 554" role="group" aria-label="Interactive Flowchart">
                  <defs>
                    <marker id="cl-arr-idle" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M0 0 L8 4 L0 8 Z" fill={isDark ? '#584c73' : '#94a3b8'} />
                    </marker>
                    <marker id="cl-arr-hot" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M0 0 L8 4 L0 8 Z" fill="#a855f7" />
                    </marker>
                  </defs>

                  <g>
                    {/* Top-down flow */}
                    {[
                      { d: 'M245 40 L245 65', key: 'start>init', dashed: false },
                      { d: 'M245 103 L245 133', key: 'init>loop', dashed: false },
                      { d: 'M245 175 L245 205', key: 'loop>test', dashed: false },
                      { d: 'M245 291 L245 323', key: 'test>update', dashed: false },
                      { d: 'M245 361 L245 390', key: 'update>loop', dashed: false },
                      /* False (F) branch from diamond rejoins right above loop-end circle */
                      { d: 'M327 248 L378 248 L378 376 L245 376', key: 'test>loop', dashed: false },
                      /* Dashed loop-back from ○ connector left+up into left tip of for hexagon */
                      { d: 'M237 398 L82 398 L82 154 L147 154', key: 'update>loop', dashed: true },
                      /* Exit straight down out of ○ connector into print(best) -> End */
                      { d: 'M245 406 L245 441', key: 'loop>out', dashed: false },
                      { d: 'M245 479 L245 508', key: 'out>end', dashed: false },
                    ].map((edge, idx) => {
                      const active = takenEdges.has(edge.key) || (edge.key === 'test>loop' && takenEdges.has('test>loop'))
                      return (
                        <path
                          key={`${edge.key}-${idx}`}
                          d={edge.d}
                          stroke={active ? '#a855f7' : isDark ? '#4c4066' : '#94a3b8'}
                          strokeWidth={active ? '2.1' : '1.6'}
                          strokeDasharray={edge.dashed ? '5 4' : 'none'}
                          fill="none"
                          markerEnd={edge.d.endsWith('245 376') ? undefined : active ? 'url(#cl-arr-hot)' : 'url(#cl-arr-idle)'}
                        />
                      )
                    })}

                    {/* Loop End Connector Circle (○) */}
                    <circle
                      cx="245"
                      cy="398"
                      r="7.5"
                      fill={isDark ? '#0e0b16' : '#ffffff'}
                      stroke={takenEdges.has('loop>out') || takenEdges.has('update>loop') ? '#a855f7' : isDark ? '#7c6b9e' : '#94a3b8'}
                      strokeWidth="1.8"
                    />
                    <text x="260" y="401" fill={isDark ? '#94a3b8' : '#64748b'} fontSize="10" fontFamily="JetBrains Mono">loop ends</text>

                    <text x="255" y="194" fill={isDark ? '#94a3b8' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono">next x</text>
                    <text x="255" y="311" fill={isDark ? '#94a3b8' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono">T</text>
                    <text x="342" y="241" fill={isDark ? '#94a3b8' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono">F</text>
                  </g>

                  <g>
                    {Object.values(NODES).map((node) => {
                      const isNodeActive = currentStep.id === node.id
                      const ranCount = counts[node.id] || 0
                      const nodeFill = isNodeActive ? '#9333ea' : isDark ? '#0d0b14' : '#ffffff'
                      const nodeStroke = isNodeActive ? '#c084fc' : ranCount > 0 ? '#a855f7' : isDark ? '#3a2d54' : '#cbd5e1'
                      const nodeText = isNodeActive ? '#ffffff' : isDark ? '#f1f5f9' : '#0f172a'

                      return (
                        <g key={node.id}>
                          {node.type === 'term' && (
                            <rect
                              x={node.cx - node.w / 2}
                              y={node.cy - node.h / 2}
                              width={node.w}
                              height={node.h}
                              rx={node.h / 2}
                              fill={nodeFill}
                              stroke={nodeStroke}
                              strokeWidth="1.6"
                            />
                          )}
                          {node.type === 'proc' && (
                            <rect
                              x={node.cx - node.w / 2}
                              y={node.cy - node.h / 2}
                              width={node.w}
                              height={node.h}
                              rx="7"
                              fill={nodeFill}
                              stroke={nodeStroke}
                              strokeWidth="1.6"
                            />
                          )}
                          {node.type === 'loop' && (
                            <polygon
                              points={`${node.cx - node.w / 2 + 16},${node.cy - node.h / 2} ${node.cx + node.w / 2 - 16},${node.cy - node.h / 2} ${node.cx + node.w / 2},${node.cy} ${node.cx + node.w / 2 - 16},${node.cy + node.h / 2} ${node.cx - node.w / 2 + 16},${node.cy + node.h / 2} ${node.cx - node.w / 2},${node.cy}`}
                              fill={nodeFill}
                              stroke={nodeStroke}
                              strokeWidth="1.6"
                            />
                          )}
                          {node.type === 'dec' && (
                            <polygon
                              points={`${node.cx},${node.cy - node.h / 2} ${node.cx + node.w / 2},${node.cy} ${node.cx},${node.cy + node.h / 2} ${node.cx - node.w / 2},${node.cy}`}
                              fill={nodeFill}
                              stroke={nodeStroke}
                              strokeWidth="1.6"
                            />
                          )}
                          {node.type === 'io' && (
                            <polygon
                              points={`${node.cx - node.w / 2 + 12},${node.cy - node.h / 2} ${node.cx + node.w / 2},${node.cy - node.h / 2} ${node.cx + node.w / 2 - 12},${node.cy + node.h / 2} ${node.cx - node.w / 2},${node.cy + node.h / 2}`}
                              fill={nodeFill}
                              stroke={nodeStroke}
                              strokeWidth="1.6"
                            />
                          )}
                          <text
                            x={node.cx}
                            y={node.cy + 4}
                            textAnchor="middle"
                            fill={nodeText}
                            fontSize="11.5"
                            fontFamily="JetBrains Mono"
                          >
                            {node.label}
                          </text>
                          {ranCount > 0 && node.id !== 'start' && node.id !== 'end' && (
                            <g transform={`translate(${node.cx + node.w / 2 - 8}, ${node.cy - node.h / 2 - 6})`}>
                              <rect width="22" height="15" rx="3" fill={isDark ? '#1f1235' : '#f3e8ff'} stroke="#a855f7" strokeWidth="1" />
                              <text x="11" y="11" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fill={isDark ? '#d8b4fe' : '#7e22ce'}>
                                ×{ranCount}
                              </text>
                            </g>
                          )}
                        </g>
                      )
                    })}
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Capabilities 2x2 Bento Grid */}
        <section id="capabilities" className="py-16 border-t border-inherit">
          <div className="mb-10 max-w-2xl space-y-2">
            <span className="text-xs cl-mono uppercase tracking-widest text-purple-400">Capabilities</span>
            <h2 className="text-3xl font-bold tracking-tight">Built for clarity, zero setup required.</h2>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
              Everything from multi-language execution to AST complexity and live flowchart tracing lives inside one fast browser workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.tag}
                className={`p-6 rounded-xl border transition ${
                  isDark
                    ? 'bg-[#0a0910]/90 border-purple-500/20 hover:border-purple-400/45'
                    : 'bg-white border-stone-200 hover:border-stone-300 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] cl-mono text-purple-400 tracking-wider">{cap.tag}</span>
                  <div className={`p-2 rounded-lg border ${isDark ? 'bg-[#000000] border-purple-500/25 text-purple-400' : 'bg-[#fafaf8] border-stone-200 text-purple-600'}`}>
                    {cap.icon}
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2 tracking-tight">{cap.title}</h3>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
                  {cap.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Static Time & Space Complexity Diagnostics */}
        <section id="complexity" className="py-16 border-t border-inherit">
          <div className="mb-8 max-w-2xl space-y-2">
            <span className="text-xs cl-mono uppercase tracking-widest text-purple-400">Algorithmic Analysis</span>
            <h2 className="text-3xl font-bold tracking-tight">Static Time &amp; Space Complexity</h2>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
              CodeLens parses structural AST syntax to calculate worst-case Big-O bounds and highlight bottlenecks line by line.
            </p>
          </div>

          <div className={`rounded-xl p-5 md:p-7 space-y-6 ${isDark ? 'cl-panel-dark' : 'cl-panel-light'}`}>
            <div className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 ${isDark ? 'border-purple-500/20' : 'border-stone-200'}`}>
              <div className="flex flex-wrap items-center gap-2">
                {COMPLEXITY_EXAMPLES.map((ex, idx) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => setActiveComplexityExample(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs cl-mono border transition cursor-pointer ${
                      activeComplexityExample === idx
                        ? 'bg-purple-600 text-white border-purple-500 font-semibold'
                        : isDark
                        ? 'border-purple-500/20 bg-[#000000] text-zinc-400 hover:text-zinc-200'
                        : 'border-stone-200 bg-[#fafaf8] text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {ex.title} ({ex.lang})
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onLaunchStudio}
                className={`px-3 py-1.5 rounded-lg text-xs cl-mono border cursor-pointer transition ${
                  isDark ? 'border-purple-500/25 hover:border-purple-400/50 text-zinc-200' : 'border-stone-200 hover:border-stone-300 text-stone-800'
                }`}
              >
                Analyze in Studio →
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className={`lg:col-span-7 rounded-lg border overflow-hidden ${isDark ? 'border-purple-500/20 bg-[#000000]' : 'border-stone-200 bg-[#fafaf8]'}`}>
                <div className={`flex items-center justify-between px-3.5 py-2 border-b text-xs cl-mono ${isDark ? 'border-purple-500/20 text-zinc-400' : 'border-stone-200 text-stone-500'}`}>
                  <span>{curEx.file}</span>
                  <span className="text-purple-400 font-semibold">{curEx.lang}</span>
                </div>
                <pre className="p-4 cl-mono text-xs leading-relaxed overflow-x-auto whitespace-pre">
                  {curEx.code}
                </pre>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-4 rounded-lg border space-y-1 ${isDark ? 'bg-[#000000] border-purple-500/20' : 'bg-[#fafaf8] border-stone-200'}`}>
                    <span className="text-[10px] uppercase cl-mono tracking-wider text-zinc-500 block">Time Complexity</span>
                    <span className="text-2xl font-bold cl-mono text-emerald-500 block">{curEx.time}</span>
                    <span className="text-[11px] text-zinc-500 block">Worst-case asymptotic</span>
                  </div>

                  <div className={`p-4 rounded-lg border space-y-1 ${isDark ? 'bg-[#000000] border-purple-500/20' : 'bg-[#fafaf8] border-stone-200'}`}>
                    <span className="text-[10px] uppercase cl-mono tracking-wider text-zinc-500 block">Space Complexity</span>
                    <span className="text-2xl font-bold cl-mono text-purple-400 block">{curEx.space}</span>
                    <span className="text-[11px] text-zinc-500 block">Auxiliary allocation</span>
                  </div>
                </div>

                <div className={`p-3.5 rounded-lg border text-xs space-y-1 ${isDark ? 'bg-[#000000] border-purple-500/20' : 'bg-[#fafaf8] border-stone-200'}`}>
                  <span className="font-semibold text-purple-400 block">AST Structural Insight:</span>
                  <p className={`text-[12px] leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>{curEx.insight}</p>
                </div>

                <div className={`p-3 rounded-lg border space-y-2 ${isDark ? 'bg-[#000000] border-purple-500/20' : 'bg-[#fafaf8] border-stone-200'}`}>
                  <span className="text-[10px] cl-mono uppercase tracking-wider text-zinc-500 block">Big-O Spectrum Position</span>
                  <div className="grid grid-cols-6 gap-1 text-center cl-mono text-[10px]">
                    {SPECTRUM_ITEMS.map((item, idx) => {
                      const isActive = curEx.spectrumIdx === idx
                      return (
                        <div
                          key={item.label}
                          className={`p-1.5 rounded border transition-all ${isActive ? 'font-bold scale-105' : 'border-transparent opacity-55'}`}
                          style={{
                            borderColor: isActive ? item.color : 'transparent',
                            backgroundColor: isActive ? `${item.color}22` : 'transparent',
                            color: isActive ? item.color : 'inherit',
                          }}
                        >
                          {item.label}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Studio Themes & Closer */}
        <section id="themes" className="py-16 border-t border-inherit">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs cl-mono uppercase tracking-widest text-purple-400">Studio Themes</span>
              <h2 className="text-3xl font-bold tracking-tight">Crafted for long coding sessions.</h2>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
                Preview high-contrast studio palettes below, or switch Dark &amp; Light mode inside the Studio anytime with <kbd className="px-1.5 py-0.5 rounded border border-current/20 cl-mono text-[11px]">⌘P</kbd> / <kbd className="px-1.5 py-0.5 rounded border border-current/20 cl-mono text-[11px]">Ctrl+P</kbd>.
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                {Object.values(PALETTES).map((p) => {
                  const active = previewPalette === p.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPreviewPalette(p.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs cl-mono border cursor-pointer transition flex items-center gap-2 ${
                        active
                          ? 'text-white font-semibold'
                          : isDark
                          ? 'border-purple-500/20 bg-[#0a0910] text-zinc-400 hover:text-zinc-200'
                          : 'border-stone-200 bg-white text-stone-600 hover:text-stone-900'
                      }`}
                      style={{
                        borderColor: active ? p.accent : undefined,
                        backgroundColor: active ? `${p.accent}20` : undefined,
                        color: active ? (isDark ? '#ffffff' : p.accent) : undefined,
                      }}
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.accent }} />
                      <span>{p.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                className="rounded-xl overflow-hidden transition-all duration-300 shadow-xl"
                style={{
                  backgroundColor: activePal.surface,
                  border: `1px solid ${activePal.border}`,
                  color: activePal.text,
                }}
              >
                <div className="px-4 py-2.5 flex items-center justify-between text-xs cl-mono" style={{ borderBottom: `1px solid ${activePal.border}` }}>
                  <span style={{ color: activePal.muted }}>two_sum.py</span>
                  <span className="px-2.5 py-0.5 rounded font-semibold text-white" style={{ backgroundColor: activePal.accent }}>
                    Run
                  </span>
                </div>
                <pre className="p-5 cl-mono text-xs leading-6 overflow-x-auto" style={{ backgroundColor: activePal.bg }}>
                  <div><span style={{ color: activePal.keyword }}>def</span> two_sum(nums, target):</div>
                  <div style={{ color: activePal.muted }}>    # O(n) hash map lookup</div>
                  <div>    seen = &#123;&#125;</div>
                  <div>    <span style={{ color: activePal.keyword }}>for</span> i, x <span style={{ color: activePal.keyword }}>in</span> enumerate(nums):</div>
                  <div className="px-2 -mx-2 rounded" style={{ backgroundColor: activePal.activeLine }}>        <span style={{ color: activePal.keyword }}>if</span> target - x <span style={{ color: activePal.keyword }}>in</span> seen: <span style={{ color: activePal.keyword }}>return</span> [seen[target - x], i]</div>
                </pre>
                <div className="px-4 py-2.5 flex items-center justify-between text-xs cl-mono" style={{ borderTop: `1px solid ${activePal.border}` }}>
                  <span style={{ color: activePal.accent }}>{activePal.name}</span>
                  <span>[0, 1] · O(n)</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Closer CTA */}
        <section className="py-16 border-t border-inherit">
          <div className={`rounded-xl p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${isDark ? 'cl-panel-dark' : 'cl-panel-light'}`}>
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight">Ready to see how your code actually flows?</h2>
              <p className={`text-sm ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
                Zero setup. Free for students and problem-solvers.
              </p>
            </div>
            <button
              type="button"
              onClick={onLaunchStudio}
              className="px-5 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold cursor-pointer transition shrink-0 shadow-sm border border-purple-400/25"
            >
              Launch Studio →
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className={`relative z-10 border-t py-8 ${isDark ? 'border-purple-500/20 text-zinc-500' : 'border-stone-200 text-stone-500'}`}>
        <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <span>Engineered by Parikshit Thakur · Built for students &amp; DSA practice.</span>
          <div className="flex items-center gap-5 cl-mono">
            <a href="https://github.com/parikshit-thakur25/CodeLens" target="_blank" rel="noreferrer" className="hover:underline">
              GitHub
            </a>
            <button type="button" onClick={onLaunchStudio} className="hover:underline cursor-pointer">
              Launch Studio
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
