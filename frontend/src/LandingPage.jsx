import React, { useState, useEffect, useRef } from 'react'
import './codelens-about.css'

export default function LandingPage({ onLaunchStudio }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('codeeditor:about-scheme')
      if (saved === 'light' || saved === 'dark') return saved
    }
    return 'dark'
  })

  // Selected language in Stage: 'py', 'c', or 'cpp'
  const [selectedLang, setSelectedLang] = useState('py')

  // Step in the execution stage: 0 to 19
  const [stepIdx, setStepIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  // Interactive Complexity Demo State
  const [activeComplexityExample, setActiveComplexityExample] = useState(0)

  // Interactive Theme Preview Palette
  const [previewPalette, setPreviewPalette] = useState('electric-blue')

  // Video play state in Section 05
  const videoRef = useRef(null)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)

  // Languages data for the Living Stage
  const LANGS = {
    py: {
      id: 'py',
      idx: '01',
      file: 'sum_evens.py',
      name: 'Python',
      lines: [
        { num: 1, code: 'total = 0', node: 'init' },
        { num: 2, code: 'for n in range(1, 7):', node: 'loop' },
        { num: 3, code: '    if n % 2 == 0:', node: 'test' },
        { num: 4, code: '        total += n', node: 'add' },
        { num: 5, code: 'print(total)', node: 'out' },
      ],
    },
    c: {
      id: 'c',
      idx: '02',
      file: 'sum_evens.c',
      name: 'C',
      lines: [
        { num: 1, code: '#include <stdio.h>', node: null },
        { num: 2, code: '', node: null },
        { num: 3, code: 'int main(void) {', node: null },
        { num: 4, code: '    int total = 0;', node: 'init' },
        { num: 5, code: '    for (int n = 1; n < 7; n++) {', node: 'loop' },
        { num: 6, code: '        if (n % 2 == 0)', node: 'test' },
        { num: 7, code: '            total += n;', node: 'add' },
        { num: 8, code: '    printf("%d\\n", total);', node: 'out' },
        { num: 9, code: '    return 0;', node: null },
        { num: 10, code: '}', node: null },
      ],
    },
    cpp: {
      id: 'cpp',
      idx: '03',
      file: 'sum_evens.cpp',
      name: 'C++',
      lines: [
        { num: 1, code: '#include <iostream>', node: null },
        { num: 2, code: '', node: null },
        { num: 3, code: 'int main() {', node: null },
        { num: 4, code: '    int total = 0;', node: 'init' },
        { num: 5, code: '    for (int n = 1; n < 7; n++) {', node: 'loop' },
        { num: 6, code: '        if (n % 2 == 0)', node: 'test' },
        { num: 7, code: '            total += n;', node: 'add' },
        { num: 8, code: "    std::cout << total << '\\n';", node: 'out' },
        { num: 9, code: '    return 0;', node: null },
        { num: 10, code: '}', node: null },
      ],
    },
  }

  // The 19 execution steps of sum_evens
  const STEPS = [
    { id: 'start', total: 0, say: 'Start. The program begins.' },
    { id: 'init', total: 0, say: 'total is set to 0' },
    // n = 1
    { id: 'loop', n: 1, total: 0, say: 'loop: n is 1, next n' },
    { id: 'test', n: 1, total: 0, say: '1 % 2 == 0 is false, so no' },
    // n = 2
    { id: 'loop', n: 2, total: 0, say: 'loop: n is 2, next n' },
    { id: 'test', n: 2, total: 0, say: '2 % 2 == 0 is true, so yes' },
    { id: 'add', n: 2, total: 2, say: 'total += 2, total is now 2' },
    // n = 3
    { id: 'loop', n: 3, total: 2, say: 'loop: n is 3, next n' },
    { id: 'test', n: 3, total: 2, say: '3 % 2 == 0 is false, so no' },
    // n = 4
    { id: 'loop', n: 4, total: 2, say: 'loop: n is 4, next n' },
    { id: 'test', n: 4, total: 2, say: '4 % 2 == 0 is true, so yes' },
    { id: 'add', n: 4, total: 6, say: 'total += 4, total is now 6' },
    // n = 5
    { id: 'loop', n: 5, total: 6, say: 'loop: n is 5, next n' },
    { id: 'test', n: 5, total: 6, say: '5 % 2 == 0 is false, so no' },
    // n = 6
    { id: 'loop', n: 6, total: 6, say: 'loop: n is 6, next n' },
    { id: 'test', n: 6, total: 6, say: '6 % 2 == 0 is true, so yes' },
    { id: 'add', n: 6, total: 12, say: 'total += 6, total is now 12' },
    // exit loop
    { id: 'loop', total: 12, done: true, say: 'loop: no more values of n, so done' },
    { id: 'out', total: 12, say: 'the program prints 12' },
    { id: 'end', total: 12, say: 'End. The program finished.' },
  ]

  const currentStep = STEPS[stepIdx] || STEPS[0]

  // Calculate hit counts and visited paths up to stepIdx
  const counts = {}
  const takenEdges = new Set()
  for (let i = 0; i <= stepIdx; i++) {
    const s = STEPS[i]
    counts[s.id] = (counts[s.id] || 0) + 1
    if (i > 0) {
      takenEdges.add(`${STEPS[i - 1].id}>${s.id}`)
    }
  }

  // Auto-play interval for the Living Stage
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

  // Sync theme attribute with document
  useEffect(() => {
    document.body.classList.add('about')
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.palette = 'electric-blue'
    localStorage.setItem('codeeditor:about-scheme', theme)
    return () => {
      document.body.classList.remove('about')
    }
  }, [theme])

  const toggleTheme = () => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }

  // Handle video toggle
  const toggleVideo = () => {
    if (!videoRef.current) return
    if (videoRef.current.paused) {
      videoRef.current.play()
      setIsVideoPlaying(true)
    } else {
      videoRef.current.pause()
      setIsVideoPlaying(false)
    }
  }

  // Node coordinates on 490 x 548 canvas
  const NODES = {
    start: { id: 'start', cx: 245, cy: 26, w: 96, h: 34, type: 'term', label: 'Start' },
    init: { id: 'init', cx: 245, cy: 90, w: 140, h: 40, type: 'proc', label: selectedLang === 'py' ? 'total = 0' : 'total = 0;' },
    loop: { id: 'loop', cx: 245, cy: 166, w: 180, h: 46, type: 'loop', label: selectedLang === 'py' ? 'for n in range(1, 7):' : 'for (int n = 1; n < 7; n++)' },
    test: { id: 'test', cx: 245, cy: 274, w: 160, h: 96, type: 'dec', label: selectedLang === 'py' ? 'if n % 2 == 0:' : 'if (n % 2 == 0)' },
    add: { id: 'add', cx: 245, cy: 380, w: 140, h: 40, type: 'proc', label: selectedLang === 'py' ? 'total += n' : 'total += n;' },
    out: { id: 'out', cx: 245, cy: 454, w: 140, h: 40, type: 'io', label: selectedLang === 'py' ? 'print(total)' : 'printf("%d\\n", total);' },
    end: { id: 'end', cx: 245, cy: 520, w: 96, h: 34, type: 'term', label: 'End' },
  }

  // Complexity Engine Interactive Examples
  const COMPLEXITY_EXAMPLES = [
    {
      id: 'bs',
      title: 'Binary Search',
      lang: 'C++',
      file: 'binary_search.cpp',
      time: 'O(log n)',
      space: 'O(1)',
      spectrumIdx: 1, // log n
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
      spectrumIdx: 3, // n log n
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
      spectrumIdx: 4, // n^2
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
      spectrumIdx: 5, // 2^n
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
    { label: 'O(1)', color: '#10b981', desc: 'Constant' },
    { label: 'O(log n)', color: '#06b6d4', desc: 'Logarithmic' },
    { label: 'O(n)', color: '#3b82f6', desc: 'Linear' },
    { label: 'O(n log n)', color: '#8b5cf6', desc: 'Quasi-Linear' },
    { label: 'O(n²)', color: '#f59e0b', desc: 'Quadratic' },
    { label: 'O(2^n)', color: '#ef4444', desc: 'Exponential' },
  ]

  return (
    <div className="lg-page">
      {/* 1. Header Navigation */}
      <header className="about-top">
        <div className="about-head">
          <div onClick={onLaunchStudio} className="about-home cursor-pointer">
            <img src="/icons/mark-v2.svg" width="22" height="22" alt="CodeLens mark" />
            <span className="wordmark">
              <span className="wm-exec">Code</span>
              <span className="wm-flow">Lens</span>
            </span>
          </div>

          <nav className="about-nav" aria-label="On this page">
            <a href="#features">features</a>
            <a href="#complexity">complexity</a>
            <a href="#editor">the editor</a>
            <a href="#changelog">what's new</a>
          </nav>

          <span className="lg-spacer"></span>

          <button
            onClick={onLaunchStudio}
            className="about-btn about-btn-ghost about-open cursor-pointer"
          >
            Open the editor
          </button>

          <button
            type="button"
            className="lg-icon-btn lg-toggle cursor-pointer"
            id="lg-toggle"
            aria-pressed={theme === 'dark'}
            aria-label="Toggle theme"
            onClick={toggleTheme}
            style={{ display: 'inline-flex' }}
          >
            {theme === 'dark' ? (
              <svg className="i-sun" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="10" cy="10" r="3.5" />
                <path d="M10 1.5v2.5M10 16v2.5M1.5 10H4M16 10h2.5M4 4l1.8 1.8M14.2 14.2 16 16M4 16l1.8-1.8M14.2 5.8 16 4" />
              </svg>
            ) : (
              <svg className="i-moon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5Z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* 2. Main Content */}
      <main id="content">
        {/* Section 01: Hero */}
        <section className="about-hero" aria-labelledby="hero-title">
          <div className="lg-hero-copy">
            <h1 id="hero-title" tabIndex={-1}>
              Your Python, C or C++ becomes a flowchart. Then it <span className="lg-run-word">runs</span>.
            </h1>
            <p className="about-lede">
              CodeLens is a free code editor for students that runs in your browser. Every program gets a flowchart drawn from its code, and your algorithmic Time & Space complexity is explained in real time. Press Run and the chart shows which boxes ran, how many times, and which branch was taken.
            </p>
            <p className="lg-spec">
              <span>Runs on your own device ·</span> <span>nothing to install ·</span> <span>works offline</span>
            </p>
            <div className="about-ctas">
              <button
                onClick={onLaunchStudio}
                className="about-btn about-btn-primary cursor-pointer flex items-center gap-2"
              >
                <span>Open the editor</span>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" width="16" height="16">
                  <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
                </svg>
              </button>
              <a className="about-btn about-btn-ghost" href="#complexity">
                Complexity Engine
              </a>
            </div>
          </div>

          {/* Living Stage: Code + Flowchart + Run Controls */}
          <div className="lg-stage" data-phase={isPlaying ? 'run' : 'idle'} data-step={stepIdx} data-playing={isPlaying ? 'true' : 'false'}>
            <div className="lg-switcher">
              <p className="lg-sw-now">
                <span className="lg-sw-idx" id="lg-sw-idx">{LANGS[selectedLang].idx}</span>
                <span>/ 03</span>
                <span>
                  <span className="lg-sw-dot" aria-hidden="true"></span> now running · <span className="lg-sw-file">{LANGS[selectedLang].file}</span>
                </span>
              </p>
              <div className="lg-sw-tabs" role="tablist" aria-label="Language of the sample program">
                {['py', 'c', 'cpp'].map((langKey) => (
                  <button
                    key={langKey}
                    type="button"
                    className="lg-sw-tab cursor-pointer"
                    role="tab"
                    aria-selected={selectedLang === langKey}
                    onClick={() => {
                      setSelectedLang(langKey)
                      setStepIdx(0)
                      setIsPlaying(false)
                    }}
                  >
                    {LANGS[langKey].name}
                    <span className="lg-seg" aria-hidden="true">
                      <span className="seg-fill"></span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div id="lg-stage-panel" role="tabpanel">
              <div className="lg-stage-body">
                {/* Editor Column */}
                <div className="lg-ed-col">
                  <div className="lg-col-cap">
                    <span className="lg-file">{LANGS[selectedLang].file}</span>
                    <span aria-hidden="true">·</span>
                    <span>{LANGS[selectedLang].name}</span>
                  </div>

                  <ol className="lg-code" aria-label={`Source code of ${LANGS[selectedLang].file}`}>
                    {LANGS[selectedLang].lines.map((ln) => {
                      const isLineActive = ln.node === currentStep.id
                      const hitCount = ln.node ? counts[ln.node] || 0 : 0
                      return (
                        <li
                          key={ln.num}
                          data-line={ln.num}
                          className={isLineActive ? 'active-line' : ''}
                          style={{
                            backgroundColor: isLineActive ? 'var(--selection)' : 'transparent',
                            transition: 'background-color 0.2s ease',
                          }}
                        >
                          <span className="ln" aria-hidden="true">{ln.num}</span>
                          <span className="src">{ln.code}</span>
                          <span className="hits" aria-hidden="true">
                            {hitCount > 0 ? `×${hitCount}` : ''}
                          </span>
                        </li>
                      )
                    })}
                  </ol>

                  <div className="lg-outbox">
                    <span className="lg-cap" id="lg-out-cap">output</span>
                    <output className="lg-out" aria-live="polite">
                      {stepIdx >= 18 ? (
                        <span className="ok">12</span>
                      ) : (
                        <span className="none">nothing printed yet</span>
                      )}
                    </output>
                  </div>
                </div>

                {/* SVG Flowchart Graph Column */}
                <div className="lg-gr-col">
                  <svg className="lg-graph" id="lg-graph" viewBox="0 0 490 548" role="group">
                    <defs>
                      <marker id="g1-ai" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
                        <path d="M0 0 L8 4 L0 8 Z" className="arr-idle" fill="var(--border-strong)" />
                      </marker>
                      <marker id="g1-ah" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
                        <path d="M0 0 L8 4 L0 8 Z" className="arr-hot" fill="var(--action)" />
                      </marker>
                    </defs>

                    {/* Flowchart Connecting Edges */}
                    <g className="edges">
                      <path d="M245 43 L245 70" className={`edge ${takenEdges.has('start>init') ? 'e-draw' : 'e-base'}`} strokeWidth="1.8" fill="none" markerEnd="url(#g1-ai)" />
                      <path d="M245 110 L245 143" className={`edge ${takenEdges.has('init>loop') ? 'e-draw' : 'e-base'}`} strokeWidth="1.8" fill="none" markerEnd="url(#g1-ai)" />
                      <path d="M245 189 L245 226" className={`edge ${takenEdges.has('loop>test') ? 'e-draw' : 'e-base'}`} strokeWidth="1.8" fill="none" markerEnd="url(#g1-ai)" />
                      <text x="255" y="210" className="e-lbl" fill="var(--text-muted)" fontSize="11" fontFamily="Geist Mono">next n</text>

                      <path d="M245 322 L245 360" className={`edge ${takenEdges.has('test>add') ? 'e-draw' : 'e-base'}`} strokeWidth="1.8" fill="none" markerEnd="url(#g1-ai)" />
                      <text x="255" y="344" className="e-lbl" fill="var(--text-muted)" fontSize="11" fontFamily="Geist Mono">yes</text>

                      <path d="M165 274 L78 274 L78 166 L155 166" className={`edge ${takenEdges.has('test>loop') ? 'e-draw' : 'e-base'}`} strokeWidth="1.8" fill="none" markerEnd="url(#g1-ai)" />
                      <text x="120" y="266" className="e-lbl" fill="var(--text-muted)" fontSize="11" fontFamily="Geist Mono" textAnchor="middle">no</text>

                      <path d="M175 380 L44 380 L44 148 L220 148" className={`edge ${takenEdges.has('add>loop') ? 'e-draw' : 'e-base'}`} strokeWidth="1.8" fill="none" markerEnd="url(#g1-ai)" />

                      <path d="M335 166 L424 166 L424 454 L315 454" className={`edge ${takenEdges.has('loop>out') ? 'e-draw' : 'e-base'}`} strokeWidth="1.8" fill="none" markerEnd="url(#g1-ai)" />
                      <text x="432" y="300" className="e-lbl" fill="var(--text-muted)" fontSize="11" fontFamily="Geist Mono">done</text>

                      <path d="M245 474 L245 503" className={`edge ${takenEdges.has('out>end') ? 'e-draw' : 'e-base'}`} strokeWidth="1.8" fill="none" markerEnd="url(#g1-ai)" />
                    </g>

                    {/* Flowchart Nodes */}
                    <g className="nodes">
                      {Object.values(NODES).map((node) => {
                        const isNodeActive = currentStep.id === node.id
                        const ranCount = counts[node.id] || 0
                        return (
                          <g
                            key={node.id}
                            className={`nd ${ranCount > 0 ? 'ran' : ''} ${isNodeActive ? 'now' : ''}`}
                            tabIndex={0}
                          >
                            {node.type === 'term' && (
                              <rect
                                x={node.cx - node.w / 2}
                                y={node.cy - node.h / 2}
                                width={node.w}
                                height={node.h}
                                rx={node.h / 2}
                                className="shape"
                                fill={isNodeActive ? 'var(--action)' : 'var(--surface-raised)'}
                                stroke={isNodeActive ? 'var(--action)' : 'var(--border)'}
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
                                className="shape"
                                fill={isNodeActive ? 'var(--action)' : 'var(--surface-raised)'}
                                stroke={isNodeActive ? 'var(--action)' : 'var(--border)'}
                                strokeWidth="1.6"
                              />
                            )}
                            {node.type === 'loop' && (
                              <polygon
                                points={`
                                  ${node.cx - node.w / 2 + 16},${node.cy - node.h / 2}
                                  ${node.cx + node.w / 2 - 16},${node.cy - node.h / 2}
                                  ${node.cx + node.w / 2},${node.cy}
                                  ${node.cx + node.w / 2 - 16},${node.cy + node.h / 2}
                                  ${node.cx - node.w / 2 + 16},${node.cy + node.h / 2}
                                  ${node.cx - node.w / 2},${node.cy}
                                `}
                                className="shape"
                                fill={isNodeActive ? 'var(--action)' : 'var(--surface-raised)'}
                                stroke={isNodeActive ? 'var(--action)' : 'var(--border)'}
                                strokeWidth="1.6"
                              />
                            )}
                            {node.type === 'dec' && (
                              <polygon
                                points={`
                                  ${node.cx},${node.cy - node.h / 2}
                                  ${node.cx + node.w / 2},${node.cy}
                                  ${node.cx},${node.cy + node.h / 2}
                                  ${node.cx - node.w / 2},${node.cy}
                                `}
                                className="shape"
                                fill={isNodeActive ? 'var(--action)' : 'var(--surface-raised)'}
                                stroke={isNodeActive ? 'var(--action)' : 'var(--border)'}
                                strokeWidth="1.6"
                              />
                            )}
                            {node.type === 'io' && (
                              <polygon
                                points={`
                                  ${node.cx - node.w / 2 + 12},${node.cy - node.h / 2}
                                  ${node.cx + node.w / 2},${node.cy - node.h / 2}
                                  ${node.cx + node.w / 2 - 12},${node.cy + node.h / 2}
                                  ${node.cx - node.w / 2},${node.cy + node.h / 2}
                                `}
                                className="shape"
                                fill={isNodeActive ? 'var(--action)' : 'var(--surface-raised)'}
                                stroke={isNodeActive ? 'var(--action)' : 'var(--border)'}
                                strokeWidth="1.6"
                              />
                            )}

                            <text
                              x={node.cx}
                              y={node.cy + 4}
                              textAnchor="middle"
                              className="lbl"
                              fill={isNodeActive ? 'var(--on-action)' : 'var(--text)'}
                              fontSize="12"
                              fontFamily="Geist Mono"
                            >
                              {node.label}
                            </text>

                            {ranCount > 0 && node.id !== 'start' && node.id !== 'end' && (
                              <g className="badge on" transform={`translate(${node.cx + node.w / 2 - 8}, ${node.cy - node.h / 2 - 6})`}>
                                <rect width="22" height="15" rx="3" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1" />
                                <text x="11" y="11" textAnchor="middle" fontSize="10" fontFamily="Geist Mono" fill="var(--text)">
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

              {/* Run Controls Bar */}
              <div className="lg-ctl" role="group" aria-label="Run controls">
                <button
                  type="button"
                  className="lg-btn lg-btn-run cursor-pointer"
                  onClick={() => {
                    if (stepIdx >= STEPS.length - 1) {
                      setStepIdx(0)
                      setIsPlaying(true)
                    } else {
                      setIsPlaying(!isPlaying)
                    }
                  }}
                >
                  <svg className="lg-dotplay" viewBox="0 0 18 18" aria-hidden="true" width="18" height="18">
                    <circle cx="9" cy="9" r="8" fill="currentColor" fillOpacity="0.15" />
                    {isPlaying ? (
                      <path d="M6 5.5h2v7h-2zM10 5.5h2v7h-2z" fill="currentColor" />
                    ) : (
                      <path d="M7 5.2v7.6L12.6 9z" fill="currentColor" />
                    )}
                  </svg>
                  <span>{isPlaying ? 'Pause' : stepIdx >= STEPS.length - 1 ? 'Run again' : 'Run'}</span>
                </button>

                <button
                  type="button"
                  className="lg-icon-btn cursor-pointer"
                  aria-label="Step back"
                  disabled={stepIdx <= 0}
                  onClick={() => {
                    setIsPlaying(false)
                    setStepIdx((p) => Math.max(0, p - 1))
                  }}
                >
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
                    <path d="M3 3h1.8v10H3zM13 3v10L6 8z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="lg-icon-btn cursor-pointer"
                  aria-label="Step forward"
                  disabled={stepIdx >= STEPS.length - 1}
                  onClick={() => {
                    setIsPlaying(false)
                    setStepIdx((p) => Math.min(STEPS.length - 1, p + 1))
                  }}
                >
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
                    <path d="M11.2 3H13v10h-1.8zM3 3v10l7-5z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="lg-btn lg-btn-replay cursor-pointer"
                  onClick={() => {
                    setStepIdx(0)
                    setIsPlaying(true)
                  }}
                >
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" width="16" height="16">
                    <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8" />
                  </svg>
                  <span className="lg-rp-t">Replay</span>
                </button>

                <p className="lg-readout">
                  step <b>{String(stepIdx).padStart(2, '0')}</b>/19 {currentStep.say ? `· ${currentStep.say}` : ''}
                </p>
              </div>
            </div>
          </div>

          <ul className="lg-legend">
            <li>
              <span className="lg-key">
                <span className="lg-solid" aria-hidden="true"></span>
              </span>
              solid line: a path the program took
            </li>
            <li>
              <span className="lg-key">
                <span className="lg-dash" aria-hidden="true"></span>
              </span>
              dashed line: not taken yet
            </li>
            <li>
              <span className="lg-key">
                <span className="lg-badge" aria-hidden="true">×7</span>
              </span>
              how many times a box ran
            </li>
            <li>
              <span className="lg-key">
                <kbd>←</kbd>
                <kbd>→</kbd>
              </span>
              step through the run
            </li>
          </ul>
        </section>

        {/* Section 02: Features */}
        <section className="lg-band" id="features" aria-labelledby="feat-title">
          <div className="lg-sec-head">
            <div>
              <span className="lg-sec-num">02 / features</span>
              <h2 id="feat-title">Everything around the graph works without setup.</h2>
            </div>
            <p>No installer, no account, no waiting for a server. These are the parts that make CodeLens easy to keep using.</p>
          </div>

          <ol className="lg-tree" id="lg-tree">
            {/* Node 01 */}
            <li className="lg-fnode">
              <div className="lg-card">
                <div>
                  <span className="lg-port">node 01</span>
                  <h3>Runs on your own device</h3>
                  <p>
                    Python runs through Pyodide as soon as you open a file; programs that ask for input wait for you to type it, and numpy and pandas download the first time you import them. C and C++ compile in the browser with clang built for WebAssembly, after a one-time download, with errors marked on their lines and explained in plain words. Nothing to install, and it keeps working offline.
                  </p>
                </div>
                <svg className="lg-glyph" viewBox="0 0 132 96" aria-hidden="true">
                  <rect className="g-box" x="10" y="8" width="112" height="66" rx="6" />
                  <path className="g-line" d="M2 82 H130" />
                  <text className="g-t" x="22" y="30">python</text>
                  <text className="g-t" x="22" y="48">c  c++</text>
                  <circle className="g-dot" cx="100" cy="44" r="6" />
                  <path className="g-dash" d="M56 90 H118" />
                  <text className="g-m" x="8" y="94">offline</text>
                </svg>
              </div>
            </li>

            {/* Node 02: Time and Space Complexity */}
            <li className="lg-fnode">
              <div className="lg-card">
                <div>
                  <span className="lg-port">node 02</span>
                  <h3>Static Time & Space Complexity Diagnostics</h3>
                  <p>
                    CodeLens inspects syntax trees (Python AST & Tree-Sitter) to detect Big-O bounds ($O(1)$, $O(\log n)$, $O(n)$, $O(n \log n)$, $O(n^2)$) and highlights loops causing performance bottlenecks—without relying on fluctuating execution timers.
                  </p>
                </div>
                <svg className="lg-glyph" viewBox="0 0 132 96" aria-hidden="true">
                  <rect className="g-box" x="10" y="8" width="112" height="76" rx="6" />
                  <path className="g-line" d="M20 70 Q50 68 80 40 T110 20" stroke="var(--action)" strokeWidth="2" fill="none" />
                  <text className="g-t" x="24" y="32">O(n log n)</text>
                  <circle className="g-dot" cx="80" cy="40" r="4" fill="var(--action)" />
                  <text className="g-m" x="20" y="78">AST parser</text>
                </svg>
              </div>
            </li>

            {/* Node 03 */}
            <li className="lg-fnode">
              <div className="lg-card">
                <div>
                  <span className="lg-port">node 03</span>
                  <h3>Share code as a link</h3>
                  <p>
                    Send one file or a whole folder as a short link. The code can travel inside the link, so anyone can open it in CodeLens with no account. Or link the file in your repository, or make a secret gist anyone with the link can open.
                  </p>
                </div>
                <svg className="lg-glyph" viewBox="0 0 132 96" aria-hidden="true">
                  <rect className="g-box" x="4" y="10" width="62" height="76" rx="6" />
                  <path className="g-line" d="M14 28 H52 M22 44 H56 M22 58 H50 M22 72 H54" />
                  <path className="g-flow" d="M70 48 H92" />
                  <circle className="g-dot" cx="70" cy="48" r="4" />
                  <rect className="g-box" x="94" y="34" width="34" height="28" rx="14" />
                  <path className="g-line" d="M104 48 h14 M106 44 q-4 4 0 8 M116 44 q4 4 0 8" />
                </svg>
              </div>
            </li>

            {/* Node 04 */}
            <li className="lg-fnode">
              <div className="lg-card">
                <div>
                  <span className="lg-port">node 04</span>
                  <h3>40+ colour themes. Works on phones.</h3>
                  <p>
                    Pick a look you can stare at for an hour. The same editor, flowchart included, works on a phone screen, with Run in reach of your thumb.
                  </p>
                </div>
                <svg className="lg-glyph" viewBox="0 0 132 96" aria-hidden="true">
                  <rect className="s1" x="4" y="10" width="20" height="20" rx="4" />
                  <rect className="s2" x="28" y="10" width="20" height="20" rx="4" />
                  <rect className="s3" x="52" y="10" width="20" height="20" rx="4" />
                  <rect className="s4" x="4" y="34" width="20" height="20" rx="4" />
                  <rect className="s5" x="28" y="34" width="20" height="20" rx="4" />
                  <rect className="s6" x="52" y="34" width="20" height="20" rx="4" />
                  <text className="g-t g-big" x="4" y="80">40+</text>
                  <rect className="g-box" x="88" y="4" width="40" height="88" rx="8" />
                  <rect className="g-line" x="98" y="20" width="20" height="10" rx="3" />
                  <path className="g-flow" d="M108 30 V44" />
                  <path className="g-line" d="M108 44 l9 8 -9 8 -9 -8z" />
                  <path className="g-dash" d="M108 60 V76" />
                </svg>
              </div>
            </li>
          </ol>
        </section>

        {/* Section 03: Separate Feature: Static Time & Space Complexity */}
        <section className="lg-band" id="complexity" aria-labelledby="complexity-title">
          <div className="lg-sec-head">
            <div>
              <span className="lg-sec-num">03 / algorithmic analysis</span>
              <h2 id="complexity-title">Static Time & Space Complexity Diagnostics</h2>
            </div>
            <p>
              Understand algorithmic efficiency before you run. CodeLens parses structural AST syntax to calculate worst-case Big-O bounds and highlight bottlenecks line by line.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5 md:p-8 space-y-6 shadow-sm">
            {/* Algorithm Switcher Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--divider)] pb-4">
              <div className="flex flex-wrap items-center gap-2">
                {COMPLEXITY_EXAMPLES.map((ex, idx) => (
                  <button
                    key={ex.id}
                    onClick={() => setActiveComplexityExample(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition cursor-pointer ${
                      activeComplexityExample === idx
                        ? 'bg-[var(--action)] text-[var(--on-action)] border-[var(--action)] font-bold shadow-sm'
                        : 'border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {ex.title} ({ex.lang})
                  </button>
                ))}
              </div>

              <button
                onClick={onLaunchStudio}
                className="about-btn about-btn-ghost text-xs cursor-pointer py-1 px-3"
              >
                Analyze in Studio →
              </button>
            </div>

            {/* Main Complexity Viewer Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Code View (7 cols) */}
              <div className="lg:col-span-7 rounded-xl border border-[var(--border)] bg-[var(--terminal-bg)] overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--divider)] text-xs font-mono text-[var(--text-muted)]">
                  <span>{curEx.file}</span>
                  <span className="text-[var(--action)]">{curEx.lang}</span>
                </div>
                <pre className="p-4 font-mono text-xs leading-relaxed text-[var(--terminal-fg)] overflow-x-auto whitespace-pre">
                  {curEx.code}
                </pre>
              </div>

              {/* Right Diagnostic Cards (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--text-muted)] block">
                      Time Complexity
                    </span>
                    <span className="text-2xl font-bold font-mono text-emerald-500 block">
                      {curEx.time}
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)] block">
                      Worst-case asymptotic
                    </span>
                  </div>

                  <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--text-muted)] block">
                      Space Complexity
                    </span>
                    <span className="text-2xl font-bold font-mono text-sky-500 block">
                      {curEx.space}
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)] block">
                      Auxiliary allocation
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--text)] space-y-1">
                  <span className="font-semibold text-[var(--action)] block">AST Structural Insight:</span>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    {curEx.insight}
                  </p>
                </div>

                {/* Big-O Spectrum Bar */}
                <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                    Big-O Spectrum Position
                  </span>
                  <div className="grid grid-cols-6 gap-1 text-center font-mono text-[10px]">
                    {SPECTRUM_ITEMS.map((item, idx) => {
                      const isActive = curEx.spectrumIdx === idx
                      return (
                        <div
                          key={item.label}
                          className={`p-1.5 rounded border transition-all ${
                            isActive
                              ? 'border-[var(--action)] font-bold scale-105 shadow-sm'
                              : 'border-transparent opacity-60'
                          }`}
                          style={{
                            backgroundColor: isActive ? `${item.color}22` : 'transparent',
                            color: isActive ? item.color : 'inherit',
                          }}
                        >
                          <div>{item.label}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 04: Your Colours */}
        <section className="lg-band about-themes" aria-labelledby="themes-title">
          <div className="lg-sec-head">
            <div>
              <span className="lg-sec-num">04 / your colours</span>
              <h2 id="themes-title">Your colours</h2>
            </div>
            <p>CodeLens Signal is the default. 40+ themes are one click away in Settings, each checked for readable contrast. Pick one to see the editor in it.</p>
          </div>

          <div className="tp">
            <figure className="tp-window" data-palette={previewPalette}>
              <div className="tp-frame" aria-hidden="true">
                <div className="tp-top">
                  <span className="tp-file">grades.py</span>
                  <span className="tp-run">Run</span>
                </div>
                <div className="tp-body">
                  <pre className="tp-code">
                    <span className="l"><span className="k">def</span> <span className="f">average</span>(scores):</span>
                    <span className="l">    <span className="c"># skip a mark left blank</span></span>
                    <span className="l">    marks = [s <span className="k">for</span> s <span class="k">in</span> scores <span className="k">if</span> s &gt;= <span className="n">0</span>]</span>
                    <span className="l">    <span className="k">return</span> <span className="f">sum</span>(marks) / <span className="f">len</span>(marks)</span>
                    <span className="l here"><span className="f">print</span>(<span className="s">"Average:"</span>, <span className="f">average</span>([<span className="n">72</span>, <span className="n">-1</span>, <span className="n">88</span>]))</span>
                  </pre>
                  <svg className="tp-chart" viewBox="0 0 120 150">
                    <path className="tp-edge" d="M60 26v14M60 62v14M60 104v14" />
                    <rect className="tp-term" x="28" y="6" width="64" height="20" rx="10" />
                    <rect className="tp-io" x="18" y="40" width="84" height="22" rx="3" />
                    <polygon className="tp-dec" points="60,76 96,90 60,104 24,90" />
                    <rect className="tp-term" x="28" y="118" width="64" height="20" rx="10" />
                  </svg>
                </div>
                <div className="tp-out">
                  <span className="tp-ok">Finished, exit code 0</span>
                  <span>Average: 80.0</span>
                </div>
              </div>
              <figcaption className="tp-caption">The editor in {previewPalette}</figcaption>
            </figure>

            <div className="flex flex-wrap items-center gap-2 pt-4">
              {[
                { id: 'electric-blue', label: 'Electric Blue' },
                { id: 'signal', label: 'Signal' },
                { id: 'obsidian', label: 'Obsidian' },
                { id: 'emerald', label: 'Emerald' },
                { id: 'rose', label: 'Rose' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPreviewPalette(p.id)}
                  className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer transition ${
                    previewPalette === p.id
                      ? 'border-blue-500 bg-blue-500/20 text-white'
                      : 'border-zinc-700 hover:border-zinc-500 text-zinc-400'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 05: The Editor */}
        <section className="lg-band" id="editor" aria-labelledby="ed-title">
          <div className="lg-sec-head">
            <div>
              <span className="lg-sec-num">05 / the editor</span>
              <h2 id="ed-title">Code, graph and output, side by side.</h2>
            </div>
            <p>Press Run and the chart marks the path the program took, with a count on every box that ran and the output beside it.</p>
          </div>

          <div className="lg-mock" role="img">
            <div className="lg-mock-bar" aria-hidden="true">
              <span className="lg-mock-mark">
                <img src="/icons/mark-v2.svg" width="16" height="16" alt="" />
                CodeLens
              </span>
              <span className="lg-mock-tab">sum_evens.py</span>
              <span className="lg-mock-tab off">notes.txt</span>
              <span className="lg-spacer"></span>
              <span className="lg-mock-chip">Share</span>
              <span className="lg-mock-run">
                <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor">
                  <path d="M4 2.5v11l9-5.5z" />
                </svg>
                Run
              </span>
            </div>

            <div className="lg-mock-body" aria-hidden="true">
              <div className="lg-mock-pane">
                <div className="lg-col-cap"><span className="lg-file">sum_evens.py</span></div>
                <ol className="lg-code">
                  <li><span className="ln">1</span><span className="src">total = 0</span></li>
                  <li><span className="ln">2</span><span className="src">for n in range(1, 7):</span></li>
                  <li><span className="ln">3</span><span className="src">    if n % 2 == 0:</span></li>
                  <li><span className="ln">4</span><span className="src">        total += n</span></li>
                  <li><span className="ln">5</span><span className="src">print(total)</span></li>
                </ol>
              </div>

              <div className="lg-mock-pane lg-gr-col">
                <svg className="lg-graph static" viewBox="0 0 490 548">
                  <rect x="197" y="10" width="96" height="34" rx="17" className="shape" fill="var(--surface)" stroke="var(--border)" />
                  <text x="245" y="32" textAnchor="middle" fontSize="12" fill="var(--text)">Start</text>
                  <path d="M245 44 L245 80" stroke="var(--border)" strokeWidth="1.8" />
                  <rect x="175" y="80" width="140" height="40" rx="7" className="shape" fill="var(--surface)" stroke="var(--border)" />
                  <text x="245" y="104" textAnchor="middle" fontSize="12" fill="var(--text)">total = 0</text>
                  <path d="M245 120 L245 156" stroke="var(--border)" strokeWidth="1.8" />
                  <polygon points="171,156 319,156 335,179 319,202 171,202 155,179" className="shape" fill="var(--surface)" stroke="var(--border)" />
                  <text x="245" y="184" textAnchor="middle" fontSize="12" fill="var(--text)">for n in range(1, 7):</text>
                  <path d="M245 202 L245 238" stroke="var(--border)" strokeWidth="1.8" />
                  <polygon points="245,238 325,286 245,334 165,286" className="shape" fill="var(--surface)" stroke="var(--border)" />
                  <text x="245" y="290" textAnchor="middle" fontSize="12" fill="var(--text)">if n % 2 == 0:</text>
                  <path d="M245 334 L245 370" stroke="var(--border)" strokeWidth="1.8" />
                  <rect x="175" y="370" width="140" height="40" rx="7" className="shape" fill="var(--surface)" stroke="var(--border)" />
                  <text x="245" y="394" textAnchor="middle" fontSize="12" fill="var(--text)">total += n</text>
                </svg>
              </div>

              <div className="lg-mock-pane">
                <div className="lg-col-cap">output</div>
                <pre className="lg-mock-out">12</pre>
                <p className="lg-mock-note">finished, ran on this device</p>
                <ul className="lg-mock-passes">
                  <li><span>for n in range(1, 7)</span><b>×7</b></li>
                  <li><span>n % 2 == 0</span><b>×6</b></li>
                  <li><span>total += n</span><b>×3</b></li>
                </ul>
              </div>
            </div>

            <div className="lg-mock-status" aria-hidden="true">
              <span className="ok">Python · ready</span>
              <span>step 19/19</span>
              <span>total = 12</span>
              <span>7 nodes · 8 edges</span>
            </div>
          </div>

          <div className="about-flow" id="flowcharts">
            <div className="about-flow-text">
              <h3>See how your code runs</h3>
              <p>
                Open a file and its flowchart is drawn on a board beside the code. Every decision, loop and early return
                becomes a box, in the standard flowchart shapes. Click a box to jump to its lines, or read the same steps as a list.
              </p>
              <p>
                It helps with code you wrote and code you were given to read. Export the chart as a PNG or SVG for a report or an assignment. Capture makes a picture of the lines you select, ready to share.
              </p>
              <p>
                On a phone, a Code and Flowchart switch sits under the top bar, and Run waits in the dock at the bottom, in reach of your thumb.
              </p>
            </div>
            <figure className="about-shot">
              <img
                src={theme === 'dark' ? '/media/about-flowchart-dark.webp' : '/media/about-flowchart-light.webp'}
                alt="CodeLens editor interface showing code and flowchart"
                width="1200"
                height="900"
                loading="lazy"
              />
            </figure>
          </div>
        </section>

        {/* Section 06: The Tour Video */}
        <section className="lg-band about-video" aria-labelledby="video-title" id="launch-video">
          <div className="lg-sec-head">
            <div>
              <span className="lg-sec-num">06 / the tour</span>
              <h2 id="video-title">CodeLens in 23 seconds</h2>
            </div>
            <p>A short film of the real app: write, run, see the flow, on a phone too.</p>
          </div>

          <div className="lg-video-row">
            <div className="about-stage" onClick={toggleVideo} style={{ cursor: 'pointer' }}>
              <video
                ref={videoRef}
                className="about-player"
                playsInline
                muted
                loop
                autoPlay
                poster={theme === 'dark' ? '/media/launch-dark-poster.webp' : '/media/launch-poster.webp'}
                src={theme === 'dark' ? '/media/launch-dark.mp4' : '/media/launch.mp4'}
                width="1280"
                height="720"
              />
              <button
                type="button"
                className="about-play cursor-pointer"
                style={{ display: isVideoPlaying ? 'none' : 'block' }}
                onClick={(e) => {
                  e.stopPropagation()
                  toggleVideo()
                }}
              >
                Play video
              </button>
            </div>

            <div className="about-note" id="video-text">
              <p>The video has no sound. What it shows, in the real app:</p>
              <ol>
                <li>Write code. A two-line Python program, hello.py, types itself into the editor.</li>
                <li>Run it. Right in the browser. Nothing to install. Run is pressed and "Hello, Parikshit" appears in the output.</li>
                <li>See how it flows. The flowchart is drawn beside the code: the chart of a C program, grades.c, draws from Start to its end.</li>
                <li>Every box is a line of your code. A decision box is clicked and its line in the code lights up.</li>
                <li>On your phone too. Run sits in reach of your thumb. On a phone, grades.c switches between Code and its flowchart, and Run waits in the dock at the bottom.</li>
                <li>The CodeLens mark and name, Open the editor, and the address codelens.parikshit07.tech.</li>
              </ol>
              <p>
                <a href={theme === 'dark' ? '/media/launch-dark.mp4' : '/media/launch.mp4'} download="codelens.mp4">
                  Download the video
                </a>{' '}
                (MP4, 0.8 MB).
              </p>
            </div>
          </div>
        </section>

        {/* Section 07: What's New / Log */}
        <section className="lg-band about-changelog" aria-labelledby="changelog-title" id="changelog">
          <div className="lg-log">
            <div>
              <span className="lg-sec-num">07 / log</span>
              <h2 id="changelog-title">What's new</h2>
            </div>
          </div>

          <p className="lg-log-lede">
            Every change that reached the site, newest first. Features raise the middle number, fixes the last one.
          </p>

          <ul className="release-facts">
            <li>You are on <strong className="release-mono">CodeLens v0.5.0</strong></li>
            <li><strong>12 releases</strong> since Oct 2026</li>
          </ul>

          <div className="release-layout">
            <div className="release-card">
              <ol className="release-list">
                <li className="release is-first">
                  <div className="release-meta">
                    <span className="release-badge">v0.5.0</span>
                    <time className="release-date">Nov 2026</time>
                  </div>
                  <div className="release-body">
                    <h3 className="release-title">Tree-Sitter Complexity & CodeLens Studio Redesign</h3>
                    <ul className="release-items">
                      <li className="release-item">
                        <span className="release-tag" data-kind="added">added</span>
                        <span>Multi-language Monaco editor with interactive STDIN drawer.</span>
                      </li>
                      <li className="release-item">
                        <span className="release-tag" data-kind="added">added</span>
                        <span>Static Big-O complexity diagnostics for C++, Python, C, and Java.</span>
                      </li>
                      <li className="release-item">
                        <span className="release-tag" data-kind="changed">changed</span>
                        <span>Living Graph with live draggable nodes and step-by-step flowchart execution.</span>
                      </li>
                    </ul>
                  </div>
                </li>

                <li className="release">
                  <div className="release-meta">
                    <span className="release-badge">v0.4.0</span>
                    <time className="release-date">Oct 2026</time>
                  </div>
                  <div className="release-body">
                    <h3 className="release-title">Share links & WebAssembly Sandbox</h3>
                    <ul className="release-items">
                      <li className="release-item">
                        <span className="release-tag" data-kind="added">added</span>
                        <span>Share a file: a link to it in your repository or a secret gist.</span>
                      </li>
                      <li className="release-item">
                        <span className="release-tag" data-kind="changed">changed</span>
                        <span>Offline compilation using Clang WebAssembly and Pyodide.</span>
                      </li>
                    </ul>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Closer Banner */}
        <section className="lg-band" aria-labelledby="close-title">
          <div className="lg-closer">
            <div>
              <h2 id="close-title">Your next program already has a graph.</h2>
              <p>Free, in the browser, on your own device.</p>
            </div>
            <button
              onClick={onLaunchStudio}
              className="about-btn about-btn-primary cursor-pointer"
            >
              Open the editor
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="about-foot">
        <p className="about-foot-note">CodeLens is free for students.</p>
        <nav aria-label="More">
          <a href="/privacy" onClick={(e) => { e.preventDefault(); onLaunchStudio(); }}>Privacy</a>
          <a href="/terms" onClick={(e) => { e.preventDefault(); onLaunchStudio(); }}>Terms</a>
          <a href="https://github.com/parikshit-thakur25/CodeLens" target="_blank" rel="noreferrer">
            Source code
          </a>
        </nav>
      </footer>
    </div>
  )
}
