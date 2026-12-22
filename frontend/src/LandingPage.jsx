import React, { useState, useEffect, useRef } from 'react'
import './codelens-crafted.css'
import { CODELENS_RELEASES } from './releases'
import { CODELENS_PALETTES, STUDIO_PALETTES_MAP } from './palettes'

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

export default function LandingPage({ onLaunchStudio, isLight: propIsLight, onToggleTheme }) {
  const [localTheme, setLocalTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('codelens:color_scheme')
      if (saved === 'light' || saved === 'dark') return saved
    }
    return 'dark'
  })

  const isDark = propIsLight !== undefined ? !propIsLight : localTheme === 'dark'
  const theme = isDark ? 'dark' : 'light'
  const toggleTheme = () => {
    if (onToggleTheme) {
      onToggleTheme()
    } else {
      setLocalTheme((t) => (t === 'dark' ? 'light' : 'dark'))
    }
  }

  // Selected language in Interactive Workbench: 'py', 'c', 'cpp', or 'java'
  const [selectedLang, setSelectedLang] = useState('py')

  // Step in the execution stage: -1 (idle / none selected) to STEPS.length - 1
  const [stepIdx, setStepIdx] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)

  // Interactive Complexity Demo State
  const [activeComplexityExample, setActiveComplexityExample] = useState(0)

  // Interactive Theme Preview Palette
  const [previewPalette, setPreviewPalette] = useState('monochrome')

  // Expandable Release Timeline State
  const [expandedReleases, setExpandedReleases] = useState({ [CODELENS_RELEASES[0]?.version]: true, [CODELENS_RELEASES[1]?.version]: true })
  const [releaseFilter, setReleaseFilter] = useState('all')
  const [showAllReleases, setShowAllReleases] = useState(false)

  const PALETTES = STUDIO_PALETTES_MAP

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
    java: {
      id: 'java',
      file: 'PeakFinder.java',
      name: 'Java',
      lines: [
        { num: 1, code: 'public class PeakFinder {', node: null },
        { num: 2, code: '    public static void main(String[] args) {', node: null },
        { num: 3, code: '        int[] arr = {42, 87, 65};', node: null },
        { num: 4, code: '        int best = 0;', node: 'init' },
        { num: 5, code: '        for (int x : arr) {', node: 'loop' },
        { num: 6, code: '            if (x > best)', node: 'test' },
        { num: 7, code: '                best = x;', node: 'update' },
        { num: 8, code: '        System.out.println(best);', node: 'out' },
        { num: 9, code: '    }', node: null },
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

  const currentStep = stepIdx >= 0 ? (STEPS[stepIdx] || STEPS[0]) : { id: null, say: 'Ready. Click Run Trace or → to begin.' }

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
    try { localStorage.setItem('codelens:color_scheme', theme) } catch (_) {}
  }, [theme])

  const NODES = {
    start: { id: 'start', cx: 245, cy: 26, w: 96, h: 32, type: 'term', label: 'Start' },
    init: { id: 'init', cx: 245, cy: 88, w: 140, h: 38, type: 'proc', label: selectedLang === 'py' ? 'best = 0' : 'int best = 0;' },
    loop: { id: 'loop', cx: 245, cy: 158, w: 196, h: 44, type: 'loop', label: selectedLang === 'py' ? 'for x in [42, 87, 65]:' : selectedLang === 'c' ? 'for (int i=0; i<3; i++)' : 'for (int x : arr)' },
    test: { id: 'test', cx: 245, cy: 258, w: 164, h: 86, type: 'dec', label: selectedLang === 'py' ? 'if x > best:' : selectedLang === 'c' ? 'if (arr[i] > best)' : 'if (x > best)' },
    update: { id: 'update', cx: 245, cy: 354, w: 140, h: 38, type: 'proc', label: selectedLang === 'py' ? 'best = x' : selectedLang === 'c' ? 'best = arr[i];' : 'best = x;' },
    out: { id: 'out', cx: 245, cy: 436, w: selectedLang === 'java' ? 196 : 156, h: 38, type: 'io', label: selectedLang === 'py' ? 'print(best)' : selectedLang === 'c' ? 'printf("%d", best);' : selectedLang === 'cpp' ? 'std::cout << best;' : 'System.out.println(best);' },
    end: { id: 'end', cx: 245, cy: 504, w: 96, h: 32, type: 'term', label: 'Stop' },
  }

  const COMPLEXITY_EXAMPLES = [
    {
      id: 'bs',
      title: 'Binary Search',
      lang: 'C++',
      langKey: 'cpp',
      ext: 'cpp',
      file: 'binary_search.cpp',
      time: 'O(log n)',
      space: 'O(1)',
      spectrumIdx: 1,
      insight: 'Logarithmic step halving detected at mid calculation. Zero auxiliary data structures.',
      code: `// Binary Search in C++ (GCC 13)
#include <iostream>
using namespace std;

int binarySearch(int arr[], int n, int target) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2; // O(log n) halving
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int main() {
    int arr[] = {2, 5, 8, 12, 16, 23, 38};
    cout << "Index: " << binarySearch(arr, 7, 16) << endl;
    return 0;
}`,
    },
    {
      id: 'ms',
      title: 'Merge Sort',
      lang: 'Python',
      langKey: 'python',
      ext: 'py',
      file: 'merge_sort.py',
      time: 'O(n log n)',
      space: 'O(n)',
      spectrumIdx: 3,
      insight: 'Divide-and-conquer recursion tree of depth log n with linear merge allocations.',
      code: `# Merge Sort in Python 3.12
def merge(left, right):
    res, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            res.append(left[i]); i += 1
        else:
            res.append(right[j]); j += 1
    return res + left[i:] + right[j:]

def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])    # log n recursion
    right = merge_sort(arr[mid:])
    return merge(left, right)       # O(n) auxiliary merge

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))`,
    },
    {
      id: 'bubble',
      title: 'Matrix Traversal',
      lang: 'C',
      langKey: 'c',
      ext: 'c',
      file: 'matrix_scan.c',
      time: 'O(n²)',
      space: 'O(1)',
      spectrumIdx: 4,
      insight: 'Nested iteration detected: Outer loop bounded by N, inner loop bounded by M.',
      code: `// 2D Matrix Scan in C (GCC 13)
#include <stdio.h>

int main() {
    int mat[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    int total = 0;
    for (int i = 0; i < 3; i++) {       // Outer loop: O(n)
        for (int j = 0; j < 3; j++) {   // Inner loop: O(n) -> Bottleneck!
            total += mat[i][j];
        }
    }
    printf("Sum: %d\\n", total);
    return 0;
}`,
    },
    {
      id: 'fib',
      title: 'Fibonacci Recursion',
      lang: 'Java',
      langKey: 'java',
      ext: 'java',
      file: 'Fibonacci.java',
      time: 'O(2^n)',
      space: 'O(n)',
      spectrumIdx: 5,
      insight: 'Unmemoized branching recursion: 2 calls per frame generate exponential tree depth.',
      code: `// Naive Recursive Fibonacci in Java 21
public class Fibonacci {
    public static int fib(int n) {
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2); // 2^n binary call branching
    }

    public static void main(String[] args) {
        System.out.println("fib(7) = " + fib(7));
    }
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

  const activePal = PALETTES[previewPalette] || CODELENS_PALETTES[0]

  return (
    <div className={`cl-landing relative min-h-screen transition-colors duration-200 ${isDark ? 'bg-[#000000] text-zinc-100' : 'bg-[#ffffff] text-stone-900'}`}>
      <DotMatrixBackground isDark={isDark} />
      {/* Top Sticky Navigation */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b ${isDark ? 'bg-[#000000]/85 border-white/[0.16]' : 'bg-[#ffffff]/90 border-zinc-300'}`}>
        <div className="max-w-6xl mx-auto px-5 h-15 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onLaunchStudio}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <img src="/icons/mark-v2.svg" width="24" height="24" alt="" className="rounded-md group-hover:scale-105 transition-transform" />
            <span className="font-bold text-[15px] tracking-tight">CodeLens</span>
          </button>

          <nav className="hidden md:flex items-center gap-1 text-xs cl-mono">
            {[
              { href: '#workbench', label: 'Workbench' },
              { href: '#capabilities', label: 'Pipeline' },
              { href: '#complexity', label: 'Complexity' },
              { href: '#runtimes', label: 'Runtimes' },
              { href: '#themes', label: 'Themes' },
              { href: '#releases', label: 'Releases' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`px-2.5 py-1.5 rounded-md transition ${
                  isDark ? 'text-zinc-400 hover:text-white hover:bg-white/[0.06]' : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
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
              className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition active:scale-[0.98] shadow-xs border ${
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
            Trace every branch.{' '}
            <span className={isDark ? 'text-zinc-400' : 'text-zinc-500'}>See Big-O</span> before you run.
          </h1>

          <p className={`text-sm sm:text-[15px] leading-relaxed max-w-2xl mx-auto ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
            Write Python, C, C++, or Java—CodeLens Studio generates live AST flowcharts beside your editor, streams interactive PTY execution, and diagnoses Time &amp; Space complexity line by line.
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

        {/* 2. Full-Width Interactive Workbench */}
        <section id="workbench" className="pb-14">
          <div className={`rounded-2xl overflow-hidden border ${isDark ? 'cl-panel-dark border-white/[0.22] bg-[#09090b]/95' : 'cl-panel-light border-zinc-300 bg-white/95 shadow-sm'}`}>
            {/* Workbench Top Toolbar */}
            <div className={`px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 ${isDark ? 'border-b border-white/[0.14]' : 'border-b border-zinc-300'}`}>
              {/* Language Switcher Pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {['py', 'c', 'cpp', 'java'].map((langKey) => {
                  const active = selectedLang === langKey
                  return (
                    <button
                      key={langKey}
                      type="button"
                      onClick={() => {
                        setSelectedLang(langKey)
                        setStepIdx(-1)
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
                    if (stepIdx < 0 || stepIdx >= STEPS.length - 1) {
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
                  disabled={stepIdx < 0}
                  onClick={() => {
                    setIsPlaying(false)
                    setStepIdx((p) => Math.max(-1, p - 1))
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
                      step <b>{String(stepIdx + 1).padStart(2, '0')}</b>/{STEPS.length}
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
                      /* Inner left return: if-false (no) loops back with rounded corners */
                      { d: 'M163 258 L100 258 Q92 258 92 250 L92 166 Q92 158 100 158 L147 158', key: 'test>loop' },
                      /* Outer left return: exits bottom of update, loops left & up into trunk above loop */
                      { d: 'M245 373 L245 381 Q245 389 237 389 L60 389 Q52 389 52 381 L52 130 Q52 122 60 122 L244 122', key: 'update>loop' },
                      /* Right exit: for-loop done routes right, down, and into top center of out */
                      { d: 'M343 158 L408 158 Q416 158 416 166 L416 393 Q416 401 408 401 L253 401 Q245 401 245 409 L245 417', key: 'loop>out' },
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
                      const nodeStroke = isNodeActive ? (isDark ? '#ffffff' : '#09090b') : ranCount > 0 ? (isDark ? '#d4d4d8' : '#18181b') : isDark ? '#71717a' : '#3f3f46'
                      const nodeText = isNodeActive ? (isDark ? '#000000' : '#ffffff') : isDark ? '#f4f4f5' : '#09090b'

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
                              strokeWidth="2"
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
                              strokeWidth="2"
                            />
                          )}
                          {node.type === 'loop' && (
                            <polygon
                              points={`${node.cx - node.w / 2 + 16},${node.cy - node.h / 2} ${node.cx + node.w / 2 - 16},${node.cy - node.h / 2} ${node.cx + node.w / 2},${node.cy} ${node.cx + node.w / 2 - 16},${node.cy + node.h / 2} ${node.cx - node.w / 2 + 16},${node.cy + node.h / 2} ${node.cx - node.w / 2},${node.cy}`}
                              fill={nodeFill}
                              stroke={nodeStroke}
                              strokeWidth="2"
                            />
                          )}
                          {node.type === 'dec' && (
                            <polygon
                              points={`${node.cx},${node.cy - node.h / 2} ${node.cx + node.w / 2},${node.cy} ${node.cx},${node.cy + node.h / 2} ${node.cx - node.w / 2},${node.cy}`}
                              fill={nodeFill}
                              stroke={nodeStroke}
                              strokeWidth="2"
                            />
                          )}
                          {node.type === 'io' && (
                            <polygon
                              points={`${node.cx - node.w / 2 + 12},${node.cy - node.h / 2} ${node.cx + node.w / 2},${node.cy - node.h / 2} ${node.cx + node.w / 2 - 12},${node.cy + node.h / 2} ${node.cx - node.w / 2},${node.cy + node.h / 2}`}
                              fill={nodeFill}
                              stroke={nodeStroke}
                              strokeWidth="2"
                            />
                          )}
                          <text
                            x={node.cx}
                            y={node.cy + 4}
                            textAnchor="middle"
                            fill={nodeText}
                            fontSize="11.5"
                            fontWeight="500"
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
                  items: ['for Hexagons', 'if / else & while Diamonds', 'Pinch-to-zoom & -/+'],
                },
                {
                  step: '03',
                  shape: 'I / O STREAM',
                  tag: 'MULTI-TIER RUNNER',
                  title: 'In-Browser Pyodide + Pre-Connected PTY Runner',
                  desc: 'Runs non-interactive Python locally in ~15ms via Pyodide WebAssembly, uses pre-connected WebSockets + binary/bytecode caches for C/C++/Java, and falls back cleanly to Codapi/cloud sandboxes with live stdin, Ctrl+D, and cursor-drag terminal resizing.',
                  items: ['Pyodide WASM (~15ms)', 'Compile cache & Codapi', 'Live stdin & Ctrl+D'],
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
                        ? 'bg-[#09090b]/95 border-white/[0.20] hover:border-white/35'
                        : 'bg-white border-zinc-300 shadow-xs hover:border-zinc-500'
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

          <div className={`rounded-2xl p-4 md:p-6 space-y-6 border ${isDark ? 'cl-panel-dark border-white/[0.22] bg-[#09090b]/95' : 'cl-panel-light border-zinc-300 bg-white/95 shadow-sm'}`}>
            <div className={`flex flex-wrap items-center justify-between gap-3 pb-4 border-b ${isDark ? 'border-white/[0.14]' : 'border-zinc-300'}`}>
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
                onClick={() => onLaunchStudio({
                  name: curEx.file,
                  language: curEx.langKey,
                  ext: curEx.ext,
                  code: curEx.code,
                })}
                className={`px-3 py-1.5 rounded-lg text-xs cl-mono cursor-pointer transition ${
                  isDark ? 'text-zinc-200 hover:text-white hover:bg-white/[0.08]' : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                Analyze in Studio →
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className={`lg:col-span-7 rounded-xl overflow-hidden border ${isDark ? 'bg-black/55 border-white/[0.14]' : 'bg-white/75 border-zinc-300'}`}>
                <div className={`flex items-center justify-between px-3.5 py-2 border-b text-xs cl-mono ${isDark ? 'border-white/[0.14] text-zinc-400' : 'border-zinc-300 text-stone-500'}`}>
                  <span>{curEx.file}</span>
                  <span className={`font-semibold ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>{curEx.lang}</span>
                </div>
                <pre className="p-4 cl-mono text-xs leading-relaxed overflow-x-auto whitespace-pre">
                  {curEx.code}
                </pre>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-4 rounded-xl space-y-1 border ${isDark ? 'bg-white/[0.03] border-white/[0.14]' : 'bg-black/[0.02] border-zinc-300'}`}>
                    <span className="text-[10px] uppercase cl-mono tracking-wider text-zinc-500 block">Time Complexity</span>
                    <span className="text-2xl font-bold cl-mono text-emerald-500 block">{curEx.time}</span>
                    <span className="text-[11px] text-zinc-500 block">Worst-case asymptotic</span>
                  </div>

                  <div className={`p-4 rounded-xl space-y-1 border ${isDark ? 'bg-white/[0.03] border-white/[0.14]' : 'bg-black/[0.02] border-zinc-300'}`}>
                    <span className="text-[10px] uppercase cl-mono tracking-wider text-zinc-500 block">Space Complexity</span>
                    <span className={`text-2xl font-bold cl-mono block ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>{curEx.space}</span>
                    <span className="text-[11px] text-zinc-500 block">Auxiliary allocation</span>
                  </div>
                </div>

                <div className={`p-3.5 rounded-xl text-xs space-y-1 border ${isDark ? 'bg-white/[0.03] border-white/[0.14]' : 'bg-black/[0.02] border-zinc-300'}`}>
                  <span className={`font-semibold block ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>AST Structural Insight:</span>
                  <p className={`text-[12px] leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>{curEx.insight}</p>
                </div>

                <div className={`p-3.5 rounded-xl space-y-2 border ${isDark ? 'bg-white/[0.03] border-white/[0.14]' : 'bg-black/[0.02] border-zinc-300'}`}>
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

        {/* 4.5 Execution Runtimes & Studio Keybindings */}
        <section id="runtimes" className="py-16">
          <div className="mb-8 max-w-2xl space-y-2">
            <span className={`text-xs cl-mono uppercase tracking-widest ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Runtime Matrix &amp; Keybindings</span>
            <h2 className="text-3xl font-bold tracking-tight">Four toolchains, zero local setup.</h2>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
              Inspect how each language compiles, streams STDIN/STDOUT, and maps to AST flowcharts inside CodeLens Studio.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className={`lg:col-span-7 rounded-2xl border overflow-hidden ${isDark ? 'bg-[#09090b]/95 border-white/[0.22]' : 'bg-white/95 border-zinc-300 shadow-sm'}`}>
              <div className={`px-4 py-3 border-b flex items-center justify-between text-xs cl-mono ${isDark ? 'border-white/[0.14] text-zinc-400' : 'border-zinc-300 text-zinc-600'}`}>
                <span className="font-semibold">SUPPORTED RUNTIMES</span>
                <span>PYODIDE · PTY · CODAPI</span>
              </div>
              <div className={`divide-y ${isDark ? 'divide-white/[0.10]' : 'divide-zinc-200'}`}>
                {[
                  { name: 'Python 3.12', ext: 'main.py', langKey: 'python', fileExt: 'py', runner: 'Pyodide WASM (~15ms) + PTY', ast: 'Native Python AST', code: 'def solve():\n    for i in range(1, 5):\n        print(i * i)\n\nsolve()\n' },
                  { name: 'C (GCC 13)', ext: 'main.c', langKey: 'c', fileExt: 'c', runner: 'GCC 13 + Binary Cache + Codapi', ast: 'Brace-Scope C AST', code: '#include <stdio.h>\nint main(void) {\n    for (int i = 1; i <= 4; i++)\n        printf("%d\\n", i * i);\n    return 0;\n}\n' },
                  { name: 'C++ 20', ext: 'main.cpp', langKey: 'cpp', fileExt: 'cpp', runner: 'G++ 20 + Binary Cache + Codapi', ast: 'Brace-Scope C++ AST', code: '#include <iostream>\nint main() {\n    for (int i = 1; i <= 4; i++)\n        std::cout << i * i << "\\n";\n    return 0;\n}\n' },
                  { name: 'Java 21', ext: 'Main.java', langKey: 'java', fileExt: 'java', runner: 'JDK 21 (-Xmx96m) + Codapi', ast: 'Brace-Scope Java AST', code: 'public class Main {\n    public static void main(String[] args) {\n        for (int i = 1; i <= 4; i++)\n            System.out.println(i * i);\n    }\n}\n' },
                ].map((rt) => (
                  <div key={rt.name} className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{rt.name}</span>
                        <span className={`text-[10px] cl-mono px-1.5 py-0.5 rounded border ${isDark ? 'border-white/[0.14] text-zinc-400' : 'border-zinc-300 text-zinc-600'}`}>{rt.ext}</span>
                      </div>
                      <div className={`text-xs cl-mono ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
                        {rt.runner} · {rt.ast}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onLaunchStudio({ name: rt.ext, language: rt.langKey, ext: rt.fileExt, code: rt.code })}
                      className={`px-3 py-1.5 rounded-lg text-xs cl-mono cursor-pointer border transition ${
                        isDark ? 'border-white/[0.18] bg-white/[0.04] hover:bg-white/[0.10] text-zinc-200' : 'border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-zinc-800'
                      }`}
                    >
                      Open →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className={`lg:col-span-5 rounded-2xl border overflow-hidden flex flex-col ${isDark ? 'bg-[#09090b]/95 border-white/[0.22]' : 'bg-white/95 border-zinc-300 shadow-sm'}`}>
              <div className={`px-4 py-3 border-b flex items-center justify-between text-xs cl-mono ${isDark ? 'border-white/[0.14] text-zinc-400' : 'border-zinc-300 text-zinc-600'}`}>
                <span className="font-semibold">STUDIO SHORTCUTS</span>
                <span>MAC / WIN</span>
              </div>
              <div className={`divide-y flex-1 ${isDark ? 'divide-white/[0.10]' : 'divide-zinc-200'}`}>
                {[
                  { action: 'Run Code', mac: '⌘ ↵', win: 'Ctrl + ↵' },
                  { action: 'Command Palette & Themes', mac: '⌘ P', win: 'Ctrl + P' },
                  { action: 'Toggle Line Comment', mac: '⌘ /', win: 'Ctrl + /' },
                  { action: 'Toggle Flowchart Pane', mac: '⌘ B', win: 'Ctrl + B' },
                  { action: 'Analyze Big-O Complexity', mac: '⌘ ⇧ A', win: 'Ctrl + Shift + A' },
                  { action: 'Fit Flowchart to View', mac: '⌘ 0', win: 'Ctrl + 0' },
                ].map((sc) => (
                  <div key={sc.action} className="px-4 py-3 flex items-center justify-between gap-2 text-xs">
                    <span className={isDark ? 'text-zinc-300' : 'text-stone-700'}>{sc.action}</span>
                    <div className="flex items-center gap-1.5 cl-mono shrink-0">
                      <kbd className={`px-2 py-0.5 rounded border text-[11px] ${isDark ? 'bg-black border-white/[0.18] text-zinc-200' : 'bg-zinc-50 border-zinc-300 text-zinc-800'}`}>{sc.mac}</kbd>
                      <kbd className={`px-2 py-0.5 rounded border text-[11px] ${isDark ? 'bg-black border-white/[0.18] text-zinc-400' : 'bg-zinc-50 border-zinc-300 text-zinc-600'}`}>{sc.win}</kbd>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className={isDark ? 'cl-hairline-dark' : 'cl-hairline-light'} />

        {/* 5. Studio Themes (36 Color Combinations with Small Logos) */}
        <section id="themes" className="py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-4">
              <span className={`text-xs cl-mono uppercase tracking-widest ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Studio Themes · {CODELENS_PALETTES.length} Combinations</span>
              <h2 className="text-3xl font-bold tracking-tight">Crafted for long coding sessions.</h2>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
                Pick from {CODELENS_PALETTES.length} high-contrast color combinations below to preview and apply to the Studio, or switch anytime with <kbd className="px-1.5 py-0.5 rounded border border-current/20 cl-mono text-[11px]">⌘P</kbd> / <kbd className="px-1.5 py-0.5 rounded border border-current/20 cl-mono text-[11px]">Ctrl+P</kbd>.
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1 max-h-72 overflow-y-auto pr-1">
                {CODELENS_PALETTES.map((p) => {
                  const active = previewPalette === p.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPreviewPalette(p.id)
                        try { localStorage.setItem('codelens:studio_palette', p.id) } catch (_) {}
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] cl-mono cursor-pointer transition flex items-center gap-1.5 border ${
                        active
                          ? 'font-semibold'
                          : isDark
                          ? 'bg-[#09090b] border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:border-white/20'
                          : 'bg-white border-zinc-200 text-stone-600 hover:text-stone-900 hover:border-zinc-400'
                      }`}
                      style={
                        active
                          ? {
                              borderColor: p.accent,
                              backgroundColor: `${p.accent}20`,
                              color: isDark ? '#ffffff' : p.primary,
                            }
                          : undefined
                      }
                    >
                      {/* Small Dual-Tone Theme Logo */}
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="shrink-0">
                        <rect x="1" y="1" width="14" height="14" rx="4" fill={p.bg} stroke={p.accent} strokeWidth="1.5" />
                        <path d="M6.8 5.2H5.2C4.54 5.2 4 5.74 4 6.4V9.6C4 10.26 4.54 10.8 5.2 10.8H6.8" stroke={p.text} strokeWidth="1.4" strokeLinecap="round" />
                        <path d="M9.2 5.2V10.8H11.8" stroke={p.accent} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>{p.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="lg:col-span-6 lg:sticky lg:top-20">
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

        {/* 6. Project History & Release Record (45 Sequenced Releases) */}
        <section id="releases" className="py-16">
          {(() => {
            const filteredReleases = CODELENS_RELEASES.filter((r) => {
              if (releaseFilter === 'all') return true
              return Boolean(r[releaseFilter])
            })
            const visibleReleases = showAllReleases || releaseFilter !== 'all'
              ? filteredReleases
              : filteredReleases.slice(0, 8)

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
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs cl-mono uppercase tracking-widest ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Release Record · What&apos;s New</span>
                      {CODELENS_RELEASES[0] && (
                        <span className={`px-2 py-0.5 rounded text-[11px] cl-mono font-bold border ${isDark ? 'bg-white/[0.08] border-white/20 text-white' : 'bg-zinc-900 border-zinc-900 text-white'}`}>
                          Latest {CODELENS_RELEASES[0].version}
                        </span>
                      )}
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">What&apos;s New in CodeLens</h2>
                    <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-stone-600'}`}>
                      {CODELENS_RELEASES[0]
                        ? `Latest (${CODELENS_RELEASES[0].version} · ${CODELENS_RELEASES[0].date}): ${CODELENS_RELEASES[0].title}. Click any version below to inspect what was added, fixed, or removed.`
                        : 'Sequenced record of what was added, fixed, and removed across CodeLens.'}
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

                <div className={`relative pl-6 space-y-3 border-l ${isDark ? 'border-white/[0.14]' : 'border-zinc-300'}`}>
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
                            isDark ? 'bg-[#09090b]/95 border-white/[0.18] hover:border-white/30' : 'bg-white border-zinc-300 shadow-xs hover:border-zinc-500'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedReleases((prev) => ({ ...prev, [rel.version]: !prev[rel.version] }))}
                            className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className={`px-2 py-0.5 rounded text-[11px] cl-mono font-bold border shrink-0 ${isDark ? 'bg-white/[0.08] border-white/15 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-900'}`}>
                                {rel.version}
                              </span>
                              <h3 className="text-xs sm:text-sm font-semibold tracking-tight truncate">{rel.title}</h3>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className={`text-[10px] cl-mono hidden sm:inline ${isDark ? 'text-zinc-600' : 'text-zinc-400'}`}>{rel.commit}</span>
                              <span className={`text-[11px] cl-mono ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>{rel.date}</span>
                              <span className={`text-xs cl-mono ${isDark ? 'text-zinc-500' : 'text-zinc-500'}`}>{isOpen ? '−' : '+'}</span>
                            </div>
                          </button>

                          {isOpen && (
                            <div className={`px-4 pb-3.5 pt-1 space-y-1.5 text-xs leading-relaxed border-t ${isDark ? 'border-white/[0.06]' : 'border-zinc-200'}`}>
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

                {releaseFilter === 'all' && filteredReleases.length > 8 && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllReleases((v) => !v)}
                      className={`px-4 py-2 rounded-lg text-xs cl-mono cursor-pointer border transition ${
                        isDark
                          ? 'bg-[#09090b] border-white/[0.14] hover:border-white/30 text-zinc-200'
                          : 'bg-white border-zinc-300 hover:border-zinc-500 text-zinc-800'
                      }`}
                    >
                      {showAllReleases ? 'Show fewer releases' : `Show all ${filteredReleases.length} releases`}
                    </button>
                  </div>
                )}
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

      <footer className={`relative z-10 border-t ${isDark ? 'border-white/[0.16] bg-[#000000]/80' : 'border-zinc-300 bg-white/80'}`}>
        <div className="max-w-6xl mx-auto px-5 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs cl-mono">
          <div className="flex items-center gap-2.5">
            <img src="/icons/mark-v2.svg" width="18" height="18" alt="" className="rounded" />
            <span className={isDark ? 'text-zinc-300 font-semibold' : 'text-zinc-800 font-semibold'}>CodeLens Studio</span>
            <span className={isDark ? 'text-zinc-500' : 'text-zinc-400'}>·</span>
            <span className={isDark ? 'text-zinc-400' : 'text-zinc-600'}>Python · C · C++ · Java</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="#workbench" className={isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'}>Workbench</a>
            <a href="#complexity" className={isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'}>Complexity</a>
            <a href="#runtimes" className={isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'}>Runtimes</a>
            <a href="#themes" className={isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'}>Themes</a>
            <a href="#releases" className={isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'}>Releases</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
