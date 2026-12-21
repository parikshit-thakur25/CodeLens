import React, { useState, useEffect, useRef } from 'react'
import './codelens-crafted.css'

function DotMatrixBackground({ isDark }) {
  return (
    <div
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
      style={{
        backgroundImage: isDark
          ? 'radial-gradient(rgba(255, 255, 255, 0.13) 1px, transparent 1px)'
          : 'radial-gradient(rgba(0, 0, 0, 0.11) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
      }}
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

  // Expandable 2-Month Release Timeline State
  const [expandedReleases, setExpandedReleases] = useState({ 'v2.4': true, 'v2.3': true })
  const [releaseFilter, setReleaseFilter] = useState('all')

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
      name: 'Indigo Pro',
      desc: 'High-contrast studio dark with deep indigo accents',
      accent: '#6366f1',
      bg: '#0d0b14',
      surface: '#141122',
      border: '#2d2548',
      text: '#eff1f5',
      muted: '#9ca3af',
      keyword: '#f472b6',
      activeLine: 'rgba(99, 102, 241, 0.18)',
    },
    obsidian: {
      id: 'obsidian',
      name: 'Obsidian Jet',
      desc: 'OLED pitch-black with crisp silver-slate markers',
      accent: '#94a3b8',
      bg: '#000000',
      surface: '#090a0d',
      border: '#222633',
      text: '#f8fafc',
      muted: '#94a3b8',
      keyword: '#cbd5e1',
      activeLine: 'rgba(148, 163, 184, 0.16)',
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
    start: { id: 'start', cx: 245, cy: 26, w: 96, h: 32, type: 'term', label: 'Start' },
    init: { id: 'init', cx: 245, cy: 88, w: 140, h: 38, type: 'proc', label: selectedLang === 'py' ? 'best = 0' : 'int best = 0;' },
    loop: { id: 'loop', cx: 245, cy: 158, w: 196, h: 44, type: 'loop', label: selectedLang === 'py' ? 'for x in [42, 87, 65]:' : selectedLang === 'c' ? 'for (int i=0; i<3; i++)' : 'for (int x : arr)' },
    test: { id: 'test', cx: 245, cy: 258, w: 164, h: 86, type: 'dec', label: selectedLang === 'py' ? 'if x > best:' : selectedLang === 'c' ? 'if (arr[i] > best)' : 'if (x > best)' },
    update: { id: 'update', cx: 245, cy: 354, w: 140, h: 38, type: 'proc', label: selectedLang === 'py' ? 'best = x' : selectedLang === 'c' ? 'best = arr[i];' : 'best = x;' },
    out: { id: 'out', cx: 245, cy: 436, w: 148, h: 38, type: 'io', label: selectedLang === 'py' ? 'print(best)' : 'printf("%d", best);' },
    end: { id: 'end', cx: 245, cy: 504, w: 96, h: 32, type: 'term', label: 'Stop' },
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
    <div className={`cl-landing relative min-h-screen transition-colors duration-200 ${isDark ? 'bg-[#000000] text-zinc-100' : 'bg-[#ffffff] text-stone-900'}`}>
      <DotMatrixBackground isDark={isDark} />
      {/* Top Sticky Navigation */}
      <header className={`sticky top-0 z-40 backdrop-blur-md ${isDark ? 'bg-[#000000]/75' : 'bg-[#ffffff]/75'}`}>
        <div className="max-w-6xl mx-auto px-5 h-15 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onLaunchStudio}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <img src="/icons/mark-v2.svg" width="24" height="24" alt="CodeLens logo" className="rounded-md group-hover:scale-105 transition-transform" />
            <span className="font-bold text-[15px] tracking-tight">CodeLens</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className={`p-2 rounded-lg border cursor-pointer transition ${
                isDark ? 'border-white/[0.14] bg-[#09090b] hover:bg-white/[0.08] text-zinc-300' : 'border-stone-200 bg-white hover:bg-stone-100 text-stone-700'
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
              className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition shadow-xs border ${
                isDark
                  ? 'bg-zinc-100 hover:bg-white text-black border-white/20'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-white border-zinc-900'
              }`}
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
            isDark ? 'bg-[#09090b] border-white/[0.15] text-zinc-300' : 'bg-white border-stone-200 text-stone-700'
          }`}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>PYTHON · C · C++ · JAVA // LIVE AST FLOWCHART</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-[42px] font-bold tracking-[-0.035em] leading-[1.08]">
            Write code. Watch its logic{' '}
            <span className={isDark ? 'text-zinc-400' : 'text-zinc-500'}>unfold</span> in real time.
          </h1>

          <p className={`text-sm sm:text-[15px] leading-relaxed max-w-2xl mx-auto ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
            Write Python, C, C++, or Java—see your control flow drawn as a live flowchart beside the editor, trace every branch, and inspect Time &amp; Space complexity before you submit.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href="#workbench"
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition shadow-sm border flex items-center gap-2 ${
                isDark
                  ? 'bg-zinc-100 hover:bg-white text-black border-white/20'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-white border-zinc-900'
              }`}
            >
              <span>Try Interactive Flowchart</span>
              <span>↓</span>
            </a>
            <a
              href="#complexity"
              className={`px-5 py-2.5 rounded-lg text-sm font-medium border transition ${
                isDark ? 'bg-[#09090b] border-white/[0.14] hover:border-white/30 text-zinc-200' : 'bg-white border-stone-200 hover:border-stone-300 text-stone-800'
              }`}
            >
              Explore Complexity
            </a>
          </div>
        </section>

        {/* 2. Full-Width Interactive Workbench (Borderless & Blended into Mesh) */}
        <section id="workbench" className="pb-14">
          <div className={`rounded-2xl overflow-hidden ${isDark ? 'cl-panel-dark' : 'cl-panel-light'}`}>
            {/* Workbench Top Toolbar */}
            <div className={`px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 ${isDark ? 'border-b border-white/[0.06]' : 'border-b border-black/[0.06]'}`}>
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
                          ? isDark
                            ? 'bg-zinc-100 text-black border-white font-semibold'
                            : 'bg-zinc-900 text-white border-zinc-900 font-semibold'
                          : isDark
                          ? 'bg-[#000000] text-zinc-400 border-white/[0.12] hover:text-zinc-200'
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
                  className={`px-3.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition flex items-center gap-1.5 ${
                    isDark ? 'bg-zinc-100 hover:bg-white text-black' : 'bg-zinc-900 hover:bg-zinc-800 text-white'
                  }`}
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
                    isDark ? 'border-white/[0.12] bg-[#000000] hover:bg-white/[0.08]' : 'border-stone-200 bg-white hover:bg-stone-100'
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
                    isDark ? 'border-white/[0.12] bg-[#000000] hover:bg-white/[0.08]' : 'border-stone-200 bg-white hover:bg-stone-100'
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
              <div className={`md:col-span-5 flex flex-col justify-between ${isDark ? 'bg-black/45 md:border-r md:border-white/[0.06]' : 'bg-white/55 md:border-r md:border-black/[0.06]'}`}>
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
                              ? 'bg-white/[0.12] text-white'
                              : 'bg-zinc-200/80 text-zinc-950'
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
                            isDark ? 'bg-white/[0.1] text-zinc-200' : 'bg-zinc-200 text-zinc-800'
                          }`}>
                            ×{hitCount}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Output & Step Readout */}
                <div className={`p-3.5 border-t space-y-1.5 ${isDark ? 'border-white/[0.06] bg-transparent' : 'border-black/[0.06] bg-transparent'}`}>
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
                  <p className={`text-xs cl-mono pt-1 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    {currentStep.say}
                  </p>
                </div>
              </div>

              {/* Right: Drafting-Board SVG Flowchart Canvas */}
              <div className={`md:col-span-7 p-3 flex items-center justify-center ${isDark ? 'cl-drafting-dark' : 'cl-drafting-light'}`}>
                <svg className="w-full max-w-[380px] max-h-[395px] h-auto" viewBox="0 0 490 536" role="group" aria-label="Interactive Flowchart">
                  <defs>
                    <marker id="cl-arr-idle" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M0 0 L8 4 L0 8 Z" fill={isDark ? '#52525b' : '#94a3b8'} />
                    </marker>
                    <marker id="cl-arr-hot" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M0 0 L8 4 L0 8 Z" fill={isDark ? '#ffffff' : '#18181b'} />
                    </marker>
                  </defs>

                  <g>
                    {[
                      { d: 'M245 42 L245 69', key: 'start>init' },
                      { d: 'M245 107 L245 136', key: 'init>loop' },
                      { d: 'M245 180 L245 215', key: 'loop>test' },
                      { d: 'M245 301 L245 335', key: 'test>update' },
                      /* Inner left return: if-false (no) loops back to for-hexagon left tip */
                      { d: 'M163 258 L92 258 L92 158 L147 158', key: 'test>loop' },
                      /* Outer left return: best = x loops back to for-hexagon top-left slant */
                      { d: 'M175 354 L52 354 L52 145 L157 145', key: 'update>loop' },
                      /* Right exit: for-loop done exits to print(best) */
                      { d: 'M343 158 L416 158 L416 436 L313 436', key: 'loop>out' },
                      { d: 'M245 455 L245 488', key: 'out>end' },
                    ].map((edge) => {
                      const active = takenEdges.has(edge.key)
                      return (
                        <path
                          key={edge.key}
                          d={edge.d}
                          stroke={active ? (isDark ? '#ffffff' : '#18181b') : isDark ? '#52525b' : '#94a3b8'}
                          strokeWidth={active ? '2.1' : '1.6'}
                          fill="none"
                          markerEnd={active ? 'url(#cl-arr-hot)' : 'url(#cl-arr-idle)'}
                        />
                      )
                    })}

                    <text x="255" y="200" fill={isDark ? '#94a3b8' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono">next x</text>
                    <text x="255" y="321" fill={isDark ? '#94a3b8' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono">yes</text>
                    <text x="115" y="250" fill={isDark ? '#94a3b8' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono">no</text>
                    <text x="424" y="295" fill={isDark ? '#94a3b8' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono">done</text>
                  </g>

                  <g>
                    {Object.values(NODES).map((node) => {
                      const isNodeActive = currentStep.id === node.id
                      const ranCount = counts[node.id] || 0
                      const nodeFill = isNodeActive ? (isDark ? '#ffffff' : '#18181b') : isDark ? '#09090b' : '#ffffff'
                      const nodeStroke = isNodeActive ? (isDark ? '#ffffff' : '#18181b') : ranCount > 0 ? (isDark ? '#a1a1aa' : '#52525b') : isDark ? '#3f3f46' : '#cbd5e1'
                      const nodeText = isNodeActive ? (isDark ? '#000000' : '#ffffff') : isDark ? '#f4f4f5' : '#0f172a'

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
                              <rect width="22" height="15" rx="3" fill={isDark ? '#18181b' : '#f4f4f5'} stroke={isDark ? '#71717a' : '#a1a1aa'} strokeWidth="1" />
                              <text x="11" y="11" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fill={isDark ? '#e4e4e7' : '#27272a'}>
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

        <div className={isDark ? 'cl-hairline-dark' : 'cl-hairline-light'} />

        {/* 3. Capabilities — Connected Flow Blocks */}
        <section id="capabilities" className="py-16">
          <div className="mb-10 max-w-2xl space-y-2">
            <span className={`text-xs cl-mono uppercase tracking-widest ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Capabilities // Flow Pipeline</span>
            <h2 className="text-3xl font-bold tracking-tight">Built like a flowchart, end to end.</h2>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
              Follow the flow from writing code to live diagramming, interactive execution, and Big-O complexity—all in one matte workspace.
            </p>
          </div>

          <div className="flex flex-col items-center">
            {/* Start Terminal Pill */}
            <div className={`px-6 py-1.5 rounded-full border text-xs cl-mono font-semibold ${isDark ? 'bg-[#09090b] border-white/25 text-white' : 'bg-white border-zinc-400 text-zinc-900'}`}>
              Start
            </div>

            <div className={`w-px h-6 ${isDark ? 'bg-zinc-600' : 'bg-zinc-400'}`} />
            <div className={`text-[10px] leading-none -mt-1 mb-2 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>▼</div>

            {/* Flow Block Cards */}
            <div className="w-full max-w-4xl space-y-2">
              {[
                {
                  step: '01',
                  shape: 'PROCESS',
                  tag: 'WRITE OR IMPORT',
                  title: 'Multi-Language Editor & Repo Sync',
                  desc: 'Write Python 3.12, C (GCC 13), C++ 20, or Java 21 with auto-detected extensions, ⌘/ commenting, local Finder / File Manager folder loading, and public GitHub repo import.',
                  items: ['Auto language detection', 'Finder / File Manager', 'GitHub repo import'],
                },
                {
                  step: '02',
                  shape: 'LOOP / FLOW',
                  tag: 'LIVE AST FLOWCHART',
                  title: 'Scope-Aware Flowchart Canvas',
                  desc: 'Every function renders beside your code using standard shapes: Preparation Hexagons for all for-loops, Diamonds for while / do-while & if / else, and I/O Parallelograms—with pinch-to-zoom and Fit.',
                  items: ['for Hexagons', 'if / else & while Diamonds', 'Pinch-to-zoom & Fit'],
                },
                {
                  step: '03',
                  shape: 'I / O STREAM',
                  tag: 'INTERACTIVE TERMINAL',
                  title: 'Real-Time PTY Runner',
                  desc: 'Sub-second compilation and live interactive stdin prompts with Run / Stop, optional pre-filled Input, CLI Arguments, End input (Ctrl+D), Copy output, and cursor-drag terminal resizing.',
                  items: ['Live stdin prompts', 'Ctrl+D / End input', 'Cursor-resizable'],
                },
                {
                  step: '04',
                  shape: 'OUTPUT',
                  tag: 'BIG-O & STUDIO',
                  title: 'Automatic Complexity in Terminal',
                  desc: 'Right after your code finishes running, Time & Space Big-O complexity and loop bottlenecks appear inside the same terminal—paired with 12 Mac/Win shortcuts and matte AMOLED themes.',
                  items: ['Time & Space Big-O', '12 Mac/Win shortcuts', 'Matte #000000 AMOLED'],
                },
              ].map((block, idx, arr) => (
                <div key={block.step} className="flex flex-col items-center">
                  <div
                    className={`w-full rounded-xl border p-5 transition ${
                      isDark
                        ? 'bg-[#09090b]/90 border-white/[0.14] hover:border-white/30'
                        : 'bg-white border-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] cl-mono font-bold border ${isDark ? 'bg-white/[0.06] border-white/15 text-zinc-200' : 'bg-zinc-100 border-zinc-300 text-zinc-800'}`}>
                          {block.step} · {block.shape}
                        </span>
                        <span className={`text-[11px] cl-mono tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                          {block.tag}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {block.items.map((pill) => (
                          <span
                            key={pill}
                            className={`text-[10px] cl-mono px-2 py-0.5 rounded border ${
                              isDark ? 'border-white/[0.08] bg-black text-zinc-400' : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                            }`}
                          >
                            {pill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <h3 className="text-base font-semibold tracking-tight mb-1">{block.title}</h3>
                    <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
                      {block.desc}
                    </p>
                  </div>

                  {idx < arr.length - 1 && (
                    <>
                      <div className={`w-px h-5 ${isDark ? 'bg-zinc-600' : 'bg-zinc-400'}`} />
                      <div className={`text-[10px] leading-none -mt-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>▼</div>
                    </>
                  )}
                </div>
              ))}
            </div>

            <div className={`w-px h-6 ${isDark ? 'bg-zinc-600' : 'bg-zinc-400'}`} />
            <div className={`text-[10px] leading-none -mt-1 mb-2 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>▼</div>

            {/* Stop Terminal Pill */}
            <div className={`px-6 py-1.5 rounded-full border text-xs cl-mono font-semibold ${isDark ? 'bg-[#09090b] border-white/25 text-white' : 'bg-white border-zinc-400 text-zinc-900'}`}>
              Stop
            </div>
          </div>
        </section>

        <div className={isDark ? 'cl-hairline-dark' : 'cl-hairline-light'} />

        {/* 4. Static Time & Space Complexity Diagnostics (Seamless) */}
        <section id="complexity" className="py-16">
          <div className="mb-8 max-w-2xl space-y-2">
            <span className={`text-xs cl-mono uppercase tracking-widest ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Algorithmic Analysis</span>
            <h2 className="text-3xl font-bold tracking-tight">Static Time &amp; Space Complexity</h2>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
              CodeLens parses structural AST syntax to calculate worst-case Big-O bounds and highlight bottlenecks line by line.
            </p>
          </div>

          <div className={`rounded-2xl p-4 md:p-6 space-y-6 ${isDark ? 'cl-panel-dark' : 'cl-panel-light'}`}>
            <div className={`flex flex-wrap items-center justify-between gap-3 pb-4 border-b ${isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'}`}>
              <div className="flex flex-wrap items-center gap-2">
                {COMPLEXITY_EXAMPLES.map((ex, idx) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => setActiveComplexityExample(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs cl-mono transition cursor-pointer ${
                      activeComplexityExample === idx
                        ? isDark
                          ? 'bg-zinc-100 text-black font-semibold'
                          : 'bg-zinc-900 text-white font-semibold'
                        : isDark
                        ? 'bg-white/[0.04] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.08]'
                        : 'bg-black/[0.04] text-stone-600 hover:text-stone-900 hover:bg-black/[0.08]'
                    }`}
                  >
                    {ex.title} ({ex.lang})
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onLaunchStudio}
                className={`px-3 py-1.5 rounded-lg text-xs cl-mono cursor-pointer transition ${
                  isDark ? 'text-zinc-200 hover:text-white hover:bg-white/[0.08]' : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                Analyze in Studio →
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className={`lg:col-span-7 rounded-xl overflow-hidden ${isDark ? 'bg-black/55' : 'bg-white/75'}`}>
                <div className={`flex items-center justify-between px-3.5 py-2 border-b text-xs cl-mono ${isDark ? 'border-white/[0.06] text-zinc-400' : 'border-black/[0.06] text-stone-500'}`}>
                  <span>{curEx.file}</span>
                  <span className={`font-semibold ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>{curEx.lang}</span>
                </div>
                <pre className="p-4 cl-mono text-xs leading-relaxed overflow-x-auto whitespace-pre">
                  {curEx.code}
                </pre>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-4 rounded-xl space-y-1 ${isDark ? 'bg-white/[0.03]' : 'bg-black/[0.03]'}`}>
                    <span className="text-[10px] uppercase cl-mono tracking-wider text-zinc-500 block">Time Complexity</span>
                    <span className="text-2xl font-bold cl-mono text-emerald-500 block">{curEx.time}</span>
                    <span className="text-[11px] text-zinc-500 block">Worst-case asymptotic</span>
                  </div>

                  <div className={`p-4 rounded-xl space-y-1 ${isDark ? 'bg-white/[0.03]' : 'bg-black/[0.03]'}`}>
                    <span className="text-[10px] uppercase cl-mono tracking-wider text-zinc-500 block">Space Complexity</span>
                    <span className={`text-2xl font-bold cl-mono block ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>{curEx.space}</span>
                    <span className="text-[11px] text-zinc-500 block">Auxiliary allocation</span>
                  </div>
                </div>

                <div className={`p-3.5 rounded-xl text-xs space-y-1 ${isDark ? 'bg-white/[0.03]' : 'bg-black/[0.03]'}`}>
                  <span className={`font-semibold block ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>AST Structural Insight:</span>
                  <p className={`text-[12px] leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>{curEx.insight}</p>
                </div>

                <div className={`p-3.5 rounded-xl space-y-2 ${isDark ? 'bg-white/[0.03]' : 'bg-black/[0.03]'}`}>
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

        <div className={isDark ? 'cl-hairline-dark' : 'cl-hairline-light'} />

        {/* 5. Studio Themes */}
        <section id="themes" className="py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className={`text-xs cl-mono uppercase tracking-widest ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Studio Themes</span>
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
                      className={`px-3 py-1.5 rounded-lg text-xs cl-mono cursor-pointer transition flex items-center gap-2 ${
                        active
                          ? 'text-white font-semibold'
                          : isDark
                          ? 'bg-white/[0.04] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.08]'
                          : 'bg-black/[0.04] text-stone-600 hover:text-stone-900 hover:bg-black/[0.08]'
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

        <div className={isDark ? 'cl-hairline-dark' : 'cl-hairline-light'} />

        {/* 6. Project History & Release Record (Smart Expandable Timeline) */}
        <section id="releases" className="py-16">
          {(() => {
            const RELEASES = [
              {
                version: 'v2.4',
                date: 'Dec 21, 2026',
                title: 'AMOLED Matte Studio, GitHub Import & Runner Hardening',
                added: 'Cursor-resizable sidebar & terminal, Finder / File Manager folder loader, Connect with GitHub repo importer, 12 Mac/Win shortcuts, line/block comment shortcuts (⌘/ & ⇧⌥A), auto language detection, and Complexity output inside Terminal.',
                fixed: 'Non-blocking 15s compilation (gcc/g++/javac), safe setbuf stdio injection, accurate exit codes, CRLF normalization, dark Monaco beforeMount theme, independent tab closing, and guaranteed Start → Stop flowchart nodes.',
                removed: 'Duplicate +, Share, Capture, Focus, Ready badge, Studio breadcrumb, redundant language/comment header boxes, and separate Diagnostics tab.',
              },
              {
                version: 'v2.3',
                date: 'Dec 20, 2026',
                title: 'Unified Flowchart Engine & Interactive PTY Controls',
                added: 'Unified for-loop Hexagons (Python/C/C++/Java), while & do-while Diamonds, if / else if / else branching, trackpad pinch-to-zoom, Fit control, Run/Stop, Input/Arguments drawers, and End input (Ctrl+D).',
                fixed: 'Stale WebSocket race condition, /analyze DB 500 error, -O0 fast C/C++ compile, 10ms PTY streaming, and About button redirect to landing page.',
                removed: 'Decorative purple accents across Studio, Flowchart, and Landing Page; replaced with pure #000000 matte black dot matrix & monochrome CL logo.',
              },
              {
                version: 'v2.2',
                date: 'Dec 17, 2026',
                title: 'Command Palette Color Switcher & OS-Aware Shortcuts',
                added: 'Live ⌘P / Ctrl+P studio color theme switcher, OS-aware shortcut labels (⌘ vs Ctrl), and pre-warm /health ping on Studio load.',
                fixed: 'C/C++ stdout unbuffering for interactive prompts and mobile/desktop panel responsiveness.',
                removed: 'Static non-functional palette placeholders.',
              },
              {
                version: 'v2.0',
                date: 'Nov 30, 2026',
                title: 'Live Flowchart Canvas & Zero-Login Studio',
                added: 'Side-by-side Live Flowchart panel, interactive trace workbench, and static Time & Space Big-O spectrum section.',
                fixed: 'High-contrast typography and responsive split-pane editor layout.',
                removed: 'Legacy pre-landing video walkthrough and forced login gates in favor of instant local storage workspace.',
              },
              {
                version: 'v1.8',
                date: 'Nov 08, 2026',
                title: 'WebSocket PTY Terminal & Interactive STDIN',
                added: 'Unified WebSocket PTY terminal (/ws/terminal) with real-time stdin streaming and interactive prompt detection.',
                fixed: 'Multi-line input buffering across Python, C, C++, and Java.',
                removed: 'Batch-only stdin submission restriction.',
              },
              {
                version: 'v1.5',
                date: 'Nov 05, 2026',
                title: 'Multi-Language Compiler & Cloud Runner Fallback',
                added: 'C (GCC), C++ 20, Java 21, and Python 3.12 execution with Judge0 CE fallback and persistent localStorage file tabs.',
                fixed: 'CORS configuration for codelens.parikshit07.tech, PostgreSQL psycopg2 driver selection, and Clean Light contrast.',
                removed: 'Broken external OAuth redirect.',
              },
              {
                version: 'v1.2',
                date: 'Nov 02 – Nov 04, 2026',
                title: 'AST Complexity Engine & Monaco Editor',
                added: 'Python ast & Tree-Sitter Big-O time/space analyzer (/analyze), recursion detection, and Monaco Editor with Tailwind UI.',
                fixed: 'C++ function name extraction for recursion detection and empty-code validation.',
                removed: 'Plain <textarea> code input and tracked SQLite .db files from version control.',
              },
              {
                version: 'v1.0',
                date: 'Oct 28 – Oct 29, 2026',
                title: 'FastAPI Backend Foundation',
                added: 'Initial FastAPI app structure, /health, /about, and /echo endpoints, plus repository .gitignore setup.',
                fixed: 'Removed __pycache__ artifacts from git tracking.',
                removed: null,
              },
            ]

            const visibleReleases = RELEASES.filter((r) => {
              if (releaseFilter === 'all') return true
              return Boolean(r[releaseFilter])
            })

            const allExpanded = visibleReleases.every((r) => expandedReleases[r.version])
            const toggleAll = () => {
              if (allExpanded) {
                setExpandedReleases({})
              } else {
                const next = {}
                visibleReleases.forEach((r) => { next[r.version] = true })
                setExpandedReleases(next)
              }
            }

            return (
              <>
                <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="max-w-2xl space-y-2">
                    <span className={`text-xs cl-mono uppercase tracking-widest ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Release Record · What&apos;s New</span>
                    <h2 className="text-3xl font-bold tracking-tight">What&apos;s New in CodeLens</h2>
                    <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
                      Sequenced record of what was added, fixed, and removed across CodeLens. Click any version to expand.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {['all', 'added', 'fixed', 'removed'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setReleaseFilter(f)}
                        className={`px-2.5 py-1 rounded-md text-[11px] cl-mono uppercase cursor-pointer border transition ${
                          releaseFilter === f
                            ? isDark
                              ? 'bg-zinc-100 text-black border-white font-semibold'
                              : 'bg-zinc-900 text-white border-zinc-900 font-semibold'
                            : isDark
                            ? 'bg-[#09090b] text-zinc-400 border-white/[0.12] hover:text-zinc-200'
                            : 'bg-white text-zinc-600 border-zinc-300 hover:text-zinc-900'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={toggleAll}
                      className={`px-2.5 py-1 rounded-md text-[11px] cl-mono cursor-pointer border transition ${
                        isDark ? 'bg-[#09090b] text-zinc-300 border-white/[0.12] hover:border-white/30' : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-500'
                      }`}
                    >
                      {allExpanded ? 'Collapse All' : 'Expand All'}
                    </button>
                  </div>
                </div>

                <div className={`relative pl-6 space-y-4 border-l ${isDark ? 'border-white/[0.14]' : 'border-zinc-300'}`}>
                  {visibleReleases.map((rel) => {
                    const isOpen = !!expandedReleases[rel.version] || releaseFilter !== 'all'
                    return (
                      <div key={rel.version} className="relative">
                        <span
                          className={`absolute -left-[29px] top-3.5 w-2.5 h-2.5 rounded-full border ${
                            isOpen
                              ? isDark ? 'bg-white border-black' : 'bg-zinc-900 border-white'
                              : isDark ? 'bg-zinc-700 border-black' : 'bg-zinc-400 border-white'
                          }`}
                        />
                        <div
                          className={`rounded-xl border transition ${
                            isDark ? 'bg-[#09090b]/90 border-white/[0.12] hover:border-white/25' : 'bg-white border-zinc-300 hover:border-zinc-400'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedReleases((prev) => ({ ...prev, [rel.version]: !prev[rel.version] }))}
                            className="w-full p-4 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className={`px-2 py-0.5 rounded text-[11px] cl-mono font-bold border ${isDark ? 'bg-white/[0.08] border-white/15 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-900'}`}>
                                {rel.version}
                              </span>
                              <h3 className="text-sm sm:text-base font-semibold tracking-tight">{rel.title}</h3>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className={`text-[11px] cl-mono ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>{rel.date}</span>
                              <span className={`text-xs cl-mono ${isDark ? 'text-zinc-500' : 'text-zinc-500'}`}>{isOpen ? '−' : '+'}</span>
                            </div>
                          </button>

                          {isOpen && (
                            <div className={`px-4 pb-4 pt-1 space-y-1.5 text-xs leading-relaxed border-t ${isDark ? 'border-white/[0.06]' : 'border-zinc-200'}`}>
                              {rel.added && (releaseFilter === 'all' || releaseFilter === 'added') && (
                                <div className="flex items-start gap-2 pt-1.5">
                                  <span className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] cl-mono font-semibold border ${isDark ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-emerald-300 bg-emerald-50 text-emerald-700'}`}>
                                    ADDED
                                  </span>
                                  <span className={isDark ? 'text-zinc-300' : 'text-stone-700'}>{rel.added}</span>
                                </div>
                              )}
                              {rel.fixed && (releaseFilter === 'all' || releaseFilter === 'fixed') && (
                                <div className="flex items-start gap-2 pt-1">
                                  <span className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] cl-mono font-semibold border ${isDark ? 'border-white/20 bg-white/[0.06] text-zinc-200' : 'border-zinc-300 bg-zinc-100 text-zinc-800'}`}>
                                    FIXED
                                  </span>
                                  <span className={isDark ? 'text-zinc-300' : 'text-stone-700'}>{rel.fixed}</span>
                                </div>
                              )}
                              {rel.removed && (releaseFilter === 'all' || releaseFilter === 'removed') && (
                                <div className="flex items-start gap-2 pt-1">
                                  <span className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] cl-mono font-semibold border ${isDark ? 'border-rose-500/30 bg-rose-500/10 text-rose-400' : 'border-rose-300 bg-rose-50 text-rose-700'}`}>
                                    REMOVED
                                  </span>
                                  <span className={isDark ? 'text-zinc-400' : 'text-stone-600'}>{rel.removed}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )
          })()}
        </section>

        <div className={isDark ? 'cl-hairline-dark' : 'cl-hairline-light'} />

        {/* 7. Borderless Closer CTA */}
        <section className="py-20 text-center max-w-2xl mx-auto space-y-5">
          <h2 className="text-3xl font-bold tracking-tight">Ready to see how your code actually flows?</h2>
          <p className={`text-sm ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
            Zero setup. Free for students and problem-solvers.
          </p>
          <div>
            <button
              type="button"
              onClick={onLaunchStudio}
              className={`px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition shadow-sm border ${
                isDark
                  ? 'bg-zinc-100 hover:bg-white text-black border-white/20'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-white border-zinc-900'
              }`}
            >
              Launch Studio →
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}
