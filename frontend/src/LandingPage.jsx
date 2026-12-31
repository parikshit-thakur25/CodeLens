import React, { useState, useEffect } from 'react'
import './codelens-crafted.css'
import { CODELENS_RELEASES } from './releases'
import { CODELENS_PALETTES, STUDIO_PALETTES_MAP } from './palettes'

function CodeLensLogo({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 3L20.5 11.5V21C20.5 22.8 18.5 24.5 16 24.5C13.5 24.5 11.5 22.8 11.5 21V11.5L16 3Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M14 6.8H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M11.5 12.2L13.8 13.8L16 12L18.2 13.8L20.5 12.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 16.5L5.5 19L11.5 21.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 16.5L26.5 19L20.5 21.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 26.8V29.2M12.8 28H15.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M18.2 26V28M17.2 27H19.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="16" cy="29.8" r="0.85" fill="currentColor" />
    </svg>
  )
}

function DotMatrixBackground({ isDark }) {
  return (
    <div
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
      style={{
        backgroundImage: isDark
          ? 'radial-gradient(rgba(255, 255, 255, 0.13) 1px, transparent 1px)'
          : 'radial-gradient(rgba(24, 24, 27, 0.12) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
      }}
    />
  )
}

const LANG_DEMOS = {
  py: {
    id: 'py',
    file: 'peak_finder.py',
    name: 'Python',
    stdout: '87',
    loopBadge: '×3',
    lines: [
      { num: 1, code: 'best = 0', node: 'init' },
      { num: 2, code: 'for x in [42, 87, 65]:', node: 'loop' },
      { num: 3, code: '    if x > best:', node: 'test' },
      { num: 4, code: '        best = x', node: 'update' },
      { num: 5, code: 'print(best)', node: 'out' },
    ],
    labels: {
      init: 'best = 0',
      loop: 'for x in [42, 87, 65]',
      test: 'x > best ?',
      update: 'best = x',
      out: 'print(best)',
    },
    steps: [
      { id: 'start', say: 'Program initialized.' },
      { id: 'init', say: 'best = 0' },
      { id: 'loop', say: 'Iteration 1/3: x = 42' },
      { id: 'test', say: '42 > 0 is true -> update best' },
      { id: 'update', say: 'best = 42' },
      { id: 'loop', say: 'Iteration 2/3: x = 87' },
      { id: 'test', say: '87 > 42 is true -> update best' },
      { id: 'update', say: 'best = 87' },
      { id: 'loop', say: 'Iteration 3/3: x = 65' },
      { id: 'test', say: '65 > 87 is false -> skip' },
      { id: 'loop', say: 'Loop complete (3 iterations)' },
      { id: 'out', say: 'prints 87 to stdout' },
      { id: 'end', say: 'Exited with code 0' },
    ],
  },
  c: {
    id: 'c',
    file: 'even_sum.c',
    name: 'C',
    stdout: '12',
    loopBadge: '×3',
    lines: [
      { num: 1, code: '#include <stdio.h>', node: null },
      { num: 2, code: 'int main(void) {', node: null },
      { num: 3, code: '    int sum = 0;', node: 'init' },
      { num: 4, code: '    for (int i = 1; i <= 3; i++) {', node: 'loop' },
      { num: 5, code: '        if (i * 2 > 0)', node: 'test' },
      { num: 6, code: '            sum += i * 2;', node: 'update' },
      { num: 7, code: '    }', node: null },
      { num: 8, code: '    printf("%d\\n", sum);', node: 'out' },
      { num: 9, code: '    return 0;', node: null },
      { num: 10, code: '}', node: null },
    ],
    labels: {
      init: 'int sum = 0;',
      loop: 'for (i = 1; i <= 3; i++)',
      test: 'i * 2 > 0 ?',
      update: 'sum += i * 2;',
      out: 'printf("%d", sum);',
    },
    steps: [
      { id: 'start', say: 'Program initialized.' },
      { id: 'init', say: 'sum = 0' },
      { id: 'loop', say: 'Iteration 1/3: i = 1' },
      { id: 'test', say: '2 > 0 is true -> add to sum' },
      { id: 'update', say: 'sum = 2' },
      { id: 'loop', say: 'Iteration 2/3: i = 2' },
      { id: 'test', say: '4 > 0 is true -> add to sum' },
      { id: 'update', say: 'sum = 6' },
      { id: 'loop', say: 'Iteration 3/3: i = 3' },
      { id: 'test', say: '6 > 0 is true -> add to sum' },
      { id: 'update', say: 'sum = 12' },
      { id: 'loop', say: 'Loop complete (3 iterations)' },
      { id: 'out', say: 'prints 12 to stdout' },
      { id: 'end', say: 'Exited with code 0' },
    ],
  },
  cpp: {
    id: 'cpp',
    file: 'count_pass.cpp',
    name: 'C++',
    stdout: '2',
    loopBadge: '×4',
    lines: [
      { num: 1, code: '#include <iostream>', node: null },
      { num: 2, code: 'int main() {', node: null },
      { num: 3, code: '    int pass = 0;', node: 'init' },
      { num: 4, code: '    for (int s : {35, 72, 88, 41}) {', node: 'loop' },
      { num: 5, code: '        if (s >= 50)', node: 'test' },
      { num: 6, code: '            pass++;', node: 'update' },
      { num: 7, code: '    }', node: null },
      { num: 8, code: "    std::cout << pass << '\\n';", node: 'out' },
      { num: 9, code: '    return 0;', node: null },
      { num: 10, code: '}', node: null },
    ],
    labels: {
      init: 'int pass = 0;',
      loop: 'for (int s : scores)',
      test: 's >= 50 ?',
      update: 'pass++;',
      out: 'std::cout << pass;',
    },
    steps: [
      { id: 'start', say: 'Program initialized.' },
      { id: 'init', say: 'pass = 0' },
      { id: 'loop', say: 'Iteration 1/4: s = 35' },
      { id: 'test', say: '35 >= 50 is false -> skip' },
      { id: 'loop', say: 'Iteration 2/4: s = 72' },
      { id: 'test', say: '72 >= 50 is true -> increment' },
      { id: 'update', say: 'pass = 1' },
      { id: 'loop', say: 'Iteration 3/4: s = 88' },
      { id: 'test', say: '88 >= 50 is true -> increment' },
      { id: 'update', say: 'pass = 2' },
      { id: 'loop', say: 'Iteration 4/4: s = 41' },
      { id: 'test', say: '41 >= 50 is false -> skip' },
      { id: 'loop', say: 'Loop complete (4 iterations)' },
      { id: 'out', say: 'prints 2 to stdout' },
      { id: 'end', say: 'Exited with code 0' },
    ],
  },
  java: {
    id: 'java',
    file: 'MinFinder.java',
    name: 'Java',
    stdout: '7',
    loopBadge: '×3',
    lines: [
      { num: 1, code: 'public class MinFinder {', node: null },
      { num: 2, code: '    public static void main(String[] args) {', node: null },
      { num: 3, code: '        int min = 99;', node: 'init' },
      { num: 4, code: '        for (int n : new int[]{19, 7, 24}) {', node: 'loop' },
      { num: 5, code: '            if (n < min)', node: 'test' },
      { num: 6, code: '                min = n;', node: 'update' },
      { num: 7, code: '        }', node: null },
      { num: 8, code: '        System.out.println(min);', node: 'out' },
      { num: 9, code: '    }', node: null },
      { num: 10, code: '}', node: null },
    ],
    labels: {
      init: 'int min = 99;',
      loop: 'for (int n : nums)',
      test: 'n < min ?',
      update: 'min = n;',
      out: 'System.out.println(min);',
    },
    steps: [
      { id: 'start', say: 'Program initialized.' },
      { id: 'init', say: 'min = 99' },
      { id: 'loop', say: 'Iteration 1/3: n = 19' },
      { id: 'test', say: '19 < 99 is true -> update min' },
      { id: 'update', say: 'min = 19' },
      { id: 'loop', say: 'Iteration 2/3: n = 7' },
      { id: 'test', say: '7 < 19 is true -> update min' },
      { id: 'update', say: 'min = 7' },
      { id: 'loop', say: 'Iteration 3/3: n = 24' },
      { id: 'test', say: '24 < 7 is false -> skip' },
      { id: 'loop', say: 'Loop complete (3 iterations)' },
      { id: 'out', say: 'prints 7 to stdout' },
      { id: 'end', say: 'Exited with code 0' },
    ],
  },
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
    insight: 'Search space halves every iteration via mid calculation with zero extra heap allocation.',
    code: `// Binary Search in C++ (Clang / G++ 20)
#include <iostream>
using namespace std;

int binarySearch(int arr[], int n, int target) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2; // O(log n)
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
    insight: 'Divide-and-conquer recursion tree of depth log n with linear O(n) merge buffers.',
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
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))`,
  },
  {
    id: 'bubble',
    title: 'Matrix Scan',
    lang: 'C',
    langKey: 'c',
    ext: 'c',
    file: 'matrix_scan.c',
    time: 'O(n²)',
    space: 'O(1)',
    spectrumIdx: 4,
    insight: 'Nested loops detected: outer loop bounded by N, inner loop bounded by M.',
    code: `// 2D Matrix Scan in C (GCC 13)
#include <stdio.h>

int main() {
    int mat[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    int total = 0;
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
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
    time: 'O(2ⁿ)',
    space: 'O(n)',
    spectrumIdx: 5,
    insight: 'Double self-recursion creates an exponential call tree; call stack depth scales linearly with n.',
    code: `// Naive Recursive Fibonacci in Java 21
public class Fibonacci {
    static int fib(int n) {
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }

    public static void main(String[] args) {
        System.out.println("Fib(8): " + fib(8));
    }
}`,
  },
]

const SPECTRUM_ITEMS = [
  { label: 'O(1)', tag: 'Const' },
  { label: 'O(log n)', tag: 'Log' },
  { label: 'O(n)', tag: 'Linear' },
  { label: 'O(n log n)', tag: 'LogLin' },
  { label: 'O(n²)', tag: 'Quad' },
  { label: 'O(2ⁿ)', tag: 'Exp' },
]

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

  // Morphing theme transition state
  const [morphKey, setMorphKey] = useState(0)
  const [morphColor, setMorphColor] = useState(null)

  const handleToggleTheme = () => {
    setMorphColor(isDark ? '#fdfbd8' : '#000000')
    setMorphKey((k) => k + 1)
    if (onToggleTheme) {
      onToggleTheme()
    } else {
      setLocalTheme((t) => (t === 'dark' ? 'light' : 'dark'))
    }
  }

  // Interactive workbench state: -1 = idle (all boxes unselected), 0..N-1 = active step
  const [selectedLang, setSelectedLang] = useState('py')
  const [stepIdx, setStepIdx] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [assemblyKey, setAssemblyKey] = useState(0)

  // Complexity section state
  const [activeComplexityExample, setActiveComplexityExample] = useState(0)

  // 36 Theme palettes state
  const [previewPalette, setPreviewPalette] = useState('monochrome')

  // Releases state: show 5 by default, expand older with "Show more"
  const [showAllReleases, setShowAllReleases] = useState(false)
  const [expandedReleases, setExpandedReleases] = useState({
    [CODELENS_RELEASES[0]?.version]: true,
  })

  const demo = LANG_DEMOS[selectedLang]
  const STEPS = demo.steps
  const currentStep = stepIdx >= 0 ? STEPS[stepIdx] || STEPS[0] : { id: null, say: 'Ready. Press Run Trace or switch a language to run.' }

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
    }, 460)
    return () => clearInterval(timer)
  }, [isPlaying, STEPS.length])

  useEffect(() => {
    try {
      localStorage.setItem('codelens:color_scheme', theme)
    } catch (_) {}
  }, [theme])

  const NODES = {
    start: { id: 'start', cx: 245, cy: 26, w: 96, h: 32, type: 'term', label: 'Start' },
    init: { id: 'init', cx: 245, cy: 88, w: 152, h: 38, type: 'proc', label: demo.labels.init },
    loop: { id: 'loop', cx: 245, cy: 158, w: 204, h: 44, type: 'loop', label: demo.labels.loop },
    test: { id: 'test', cx: 245, cy: 258, w: 164, h: 86, type: 'dec', label: demo.labels.test },
    update: { id: 'update', cx: 245, cy: 354, w: 148, h: 38, type: 'proc', label: demo.labels.update },
    out: { id: 'out', cx: 245, cy: 436, w: selectedLang === 'java' ? 202 : 162, h: 38, type: 'io', label: demo.labels.out },
    end: { id: 'end', cx: 245, cy: 504, w: 96, h: 32, type: 'term', label: 'Stop' },
  }

  // Straight branching/vertical edges vs slightly wavy/curvy connecting turns
  const FLOW_EDGES = [
    { d: 'M245 42 L245 69', key: 'start>init' },
    { d: 'M245 107 L245 136', key: 'init>loop' },
    { d: 'M245 180 L245 215', key: 'loop>test' },
    { d: 'M245 301 L245 335', key: 'test>update' },
    {
      d: 'M163 258 C126 258, 92 246, 92 208 C92 172, 114 158, 143 158',
      key: 'test>loop',
    },
    {
      d: 'M245 373 C245 392, 224 394, 152 390 C84 386, 52 374, 52 312 L52 178 C52 132, 82 122, 156 122 L244 122',
      key: 'update>loop',
    },
    {
      d: 'M347 158 C394 158, 416 174, 416 226 L416 348 C416 394, 386 401, 326 401 C272 401, 245 403, 245 417',
      key: 'loop>out',
    },
    { d: 'M245 455 L245 488', key: 'out>end' },
  ]

  const curEx = COMPLEXITY_EXAMPLES[activeComplexityExample]
  const activePal = STUDIO_PALETTES_MAP[previewPalette] || CODELENS_PALETTES[0]
  const visibleReleases = showAllReleases ? CODELENS_RELEASES : CODELENS_RELEASES.slice(0, 5)

  // Cream Light Mode palette (#fdfbd8) vs AMOLED Dark Mode (#000000)
  const pageClass = isDark ? 'bg-[#000000] text-zinc-100' : 'bg-[#fdfbd8] text-zinc-900'
  const panelClass = isDark
    ? 'cl-panel-dark border-white/[0.22] bg-[#09090b]/95'
    : 'cl-panel-light border-[#c9c396] bg-[#fffef0]/95 shadow-sm'
  const subCardClass = isDark
    ? 'bg-white/[0.03] border-white/[0.14]'
    : 'bg-[#f6f3c5]/80 border-[#cfc99e]'

  return (
    <div className={`cl-landing relative min-h-screen ${pageClass}`}>
      <DotMatrixBackground isDark={isDark} />

      {/* Morphing Wrap Wipe Overlay on Theme Switch */}
      {morphColor && (
        <div
          key={morphKey}
          className="cl-theme-morph-overlay fixed inset-0 z-50 pointer-events-none"
          style={{ backgroundColor: morphColor }}
          aria-hidden="true"
        />
      )}

      {/* Top Header: Inset Left Logo+Name, Right Launch Studio + Morphing Theme Toggle */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-300 ${
          isDark ? 'bg-[#000000]/85 border-white/[0.16]' : 'bg-[#fdfbd8]/90 border-[#d0ca9f]'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onLaunchStudio}
            className="flex items-center gap-2.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <CodeLensLogo
              size={26}
              className={`transition-transform duration-200 group-hover:-translate-y-0.5 ${
                isDark ? 'text-zinc-100' : 'text-zinc-900'
              }`}
            />
            <span className="font-bold text-lg tracking-tight">CodeLens</span>
          </button>

          <nav className="hidden lg:flex items-center gap-1 text-xs cl-mono">
            {[
              { href: '#workbench', label: 'Workbench' },
              { href: '#features', label: 'Features' },
              { href: '#complexity', label: 'Complexity' },
              { href: '#themes', label: 'Themes' },
              { href: '#releases', label: 'Releases' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-md transition ${
                  isDark
                    ? 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                    : 'text-zinc-700 hover:text-zinc-950 hover:bg-black/[0.05]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onLaunchStudio()}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition active:scale-[0.98] border ${
                isDark
                  ? 'bg-zinc-100 hover:bg-white text-black border-white/20'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-[#fdfbd8] border-zinc-900'
              }`}
            >
              Launch Studio
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isDark ? 'Switch to cream light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to cream light mode' : 'Switch to dark mode'}
              className={`relative w-9 h-9 rounded-lg border cursor-pointer flex items-center justify-center overflow-hidden transition-colors duration-300 ${
                isDark
                  ? 'border-white/[0.18] bg-[#09090b] hover:bg-white/[0.08] text-zinc-200'
                  : 'border-[#c9c396] bg-[#fffef0] hover:bg-[#f4f0be] text-zinc-900'
              }`}
            >
              <span
                className={`absolute transition-all duration-300 ${
                  isDark ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0'
                }`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="4.5" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" strokeLinecap="round" />
                </svg>
              </span>
              <span
                className={`absolute transition-all duration-300 ${
                  isDark ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
                }`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10">
        {/* 1. Hero Introductory Text */}
        <section className="pt-10 pb-8 max-w-4xl space-y-4">
          <h1 className="text-4xl sm:text-5xl md:text-[54px] font-bold tracking-[-0.035em] leading-[1.06]">
            Write code on the left.{' '}
            <span className={isDark ? 'text-zinc-400' : 'text-zinc-600'}>
              Watch it assemble into a live flowchart.
            </span>
          </h1>

          <p className={`text-base sm:text-lg leading-relaxed max-w-2xl ${isDark ? 'text-zinc-400' : 'text-zinc-700'}`}>
            Built for students learning algorithms in Python, C, C++, and Java—trace every branch, inspect loop iterations, and see Time &amp; Space Big-O complexity before you even run.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onLaunchStudio()}
              className={`px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer transition border ${
                isDark
                  ? 'bg-zinc-100 hover:bg-white text-black border-white/20'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-[#fdfbd8] border-zinc-900'
              }`}
            >
              Launch Studio
            </button>
            <a
              href="#features"
              className={`px-5 py-3 rounded-xl text-sm font-medium border transition ${
                isDark
                  ? 'bg-[#09090b] border-white/[0.18] hover:border-white/35 text-zinc-200'
                  : 'bg-[#fffef0] border-[#c9c396] hover:border-zinc-700 text-zinc-800'
              }`}
            >
              Explore Features
            </a>
          </div>
        </section>

        {/* 2. Hero Split View: Left Code + Right Assembling Interactive Flowchart */}
        <section id="workbench" className="pb-16">
          <div className={`rounded-2xl overflow-hidden border ${panelClass}`}>
            {/* Toolbar */}
            <div
              className={`px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b ${
                isDark ? 'border-white/[0.14]' : 'border-[#d0ca9f]'
              }`}
            >
              {/* 4 Language Switchers */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {['py', 'c', 'cpp', 'java'].map((langKey) => {
                  const active = selectedLang === langKey
                  return (
                    <button
                      key={langKey}
                      type="button"
                      onClick={() => {
                        setSelectedLang(langKey)
                        setStepIdx(0)
                        setIsPlaying(true)
                        setAssemblyKey((k) => k + 1)
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs cl-mono cursor-pointer transition border ${
                        active
                          ? isDark
                            ? 'bg-zinc-100 text-black border-white font-semibold'
                            : 'bg-zinc-900 text-[#fdfbd8] border-zinc-900 font-semibold'
                          : isDark
                          ? 'bg-[#000000] text-zinc-400 border-white/[0.14] hover:text-zinc-200'
                          : 'bg-[#fdfbd8] text-zinc-700 border-[#cfc99e] hover:text-zinc-950'
                      }`}
                    >
                      {LANG_DEMOS[langKey].file}
                    </button>
                  )
                })}
              </div>

              {/* Controls */}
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
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    isDark ? 'bg-zinc-100 hover:bg-white text-black' : 'bg-zinc-900 hover:bg-zinc-800 text-[#fdfbd8]'
                  }`}
                >
                  {isPlaying ? 'Pause' : stepIdx >= STEPS.length - 1 ? 'Run Again' : 'Run Trace'}
                </button>

                <button
                  type="button"
                  disabled={stepIdx < 0}
                  onClick={() => {
                    setIsPlaying(false)
                    setStepIdx((p) => Math.max(-1, p - 1))
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs cl-mono cursor-pointer disabled:opacity-40 transition ${
                    isDark ? 'border-white/[0.16] bg-[#000000] hover:bg-white/[0.08]' : 'border-[#c9c396] bg-[#fdfbd8] hover:bg-[#f2eeb8]'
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
                  className={`px-2.5 py-1.5 rounded-lg border text-xs cl-mono cursor-pointer disabled:opacity-40 transition ${
                    isDark ? 'border-white/[0.16] bg-[#000000] hover:bg-white/[0.08]' : 'border-[#c9c396] bg-[#fdfbd8] hover:bg-[#f2eeb8]'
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
                  className={`px-3 py-1.5 rounded-lg border text-xs cl-mono cursor-pointer transition ${
                    isDark ? 'border-white/[0.16] bg-[#000000] hover:bg-white/[0.08]' : 'border-[#c9c396] bg-[#fdfbd8] hover:bg-[#f2eeb8]'
                  }`}
                >
                  Replay
                </button>
              </div>
            </div>

            {/* Split View: Left Code (6 cols) + Right Flowchart (6 cols) */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Half: Code & Output */}
              <div
                className={`md:col-span-6 flex flex-col justify-between ${
                  isDark ? 'bg-black/50 md:border-r md:border-white/[0.14]' : 'bg-[#fdfbd8]/65 md:border-r md:border-[#d0ca9f]'
                }`}
              >
                <div className="p-4 sm:p-5 space-y-1 cl-mono text-[13px] leading-6 overflow-x-auto">
                  {demo.lines.map((ln) => {
                    const isLineActive = ln.node && ln.node === currentStep.id
                    const hitCount = ln.node ? counts[ln.node] || 0 : 0
                    return (
                      <div
                        key={ln.num}
                        className={`flex items-center justify-between px-3 py-0.5 rounded-md transition-colors ${
                          isLineActive
                            ? isDark
                              ? 'bg-white/[0.16] text-white font-semibold'
                              : 'bg-zinc-900 text-[#fdfbd8] font-semibold'
                            : isDark
                            ? 'text-zinc-300'
                            : 'text-zinc-800'
                        }`}
                      >
                        <div className="flex items-center gap-3 whitespace-pre">
                          <span
                            className={`w-4 text-right text-[11px] select-none ${
                              isLineActive
                                ? isDark
                                  ? 'text-zinc-300'
                                  : 'text-[#fdfbd8]/75'
                                : isDark
                                ? 'text-zinc-600'
                                : 'text-zinc-500'
                            }`}
                          >
                            {ln.num}
                          </span>
                          <span>{ln.code}</span>
                        </div>
                        {hitCount > 0 && (
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                              isLineActive
                                ? isDark
                                  ? 'bg-white text-black'
                                  : 'bg-[#fdfbd8] text-zinc-900'
                                : isDark
                                ? 'bg-white/[0.12] text-zinc-200'
                                : 'bg-zinc-900/10 text-zinc-900'
                            }`}
                          >
                            ×{hitCount}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Output & Step Readout */}
                <div
                  className={`p-4 border-t space-y-1.5 ${
                    isDark ? 'border-white/[0.12]' : 'border-[#d0ca9f]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] cl-mono">
                    <span className={isDark ? 'text-zinc-500' : 'text-zinc-600'}>STDOUT</span>
                    <span className={isDark ? 'text-zinc-400' : 'text-zinc-700'}>
                      step <b>{String(stepIdx + 1).padStart(2, '0')}</b>/{STEPS.length}
                    </span>
                  </div>
                  <div className="cl-mono text-sm">
                    {stepIdx >= STEPS.length - 2 ? (
                      <span className={isDark ? 'text-emerald-400 font-semibold' : 'text-emerald-700 font-semibold'}>
                        {demo.stdout}
                      </span>
                    ) : (
                      <span className={isDark ? 'text-zinc-600' : 'text-zinc-500'}>awaiting execution...</span>
                    )}
                  </div>
                  <p className={`text-xs cl-mono pt-0.5 ${isDark ? 'text-zinc-300' : 'text-zinc-800'}`}>
                    {currentStep.say}
                  </p>
                </div>
              </div>

              {/* Right Half: Assembling SVG Flowchart */}
              <div
                className={`md:col-span-6 p-4 flex items-center justify-center overflow-hidden ${
                  isDark ? 'cl-drafting-dark' : 'cl-drafting-light'
                }`}
              >
                <svg
                  key={assemblyKey}
                  className="w-full max-w-[395px] max-h-[420px] h-auto overflow-visible"
                  viewBox="0 0 490 536"
                  role="group"
                  aria-label="Interactive Flowchart"
                >
                  <defs>
                    <marker id="cl-arr-idle" viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto">
                      <path d="M0 0.8 L8 4 L0 7.2 Z" fill={isDark ? '#71717a' : '#52525b'} />
                    </marker>
                    <marker id="cl-arr-hot" viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto">
                      <path d="M0 0.8 L8 4 L0 7.2 Z" fill={isDark ? '#ffffff' : '#09090b'} />
                    </marker>
                  </defs>

                  <g>
                    {FLOW_EDGES.map((edge, idx) => {
                      const active = takenEdges.has(edge.key)
                      return (
                        <path
                          key={edge.key}
                          d={edge.d}
                          className="cl-fc-edge-assemble"
                          style={{ animationDelay: `${260 + idx * 70}ms` }}
                          stroke={active ? (isDark ? '#ffffff' : '#09090b') : isDark ? '#71717a' : '#52525b'}
                          strokeWidth={active ? '2.1' : '1.6'}
                          fill="none"
                          markerEnd={active ? 'url(#cl-arr-hot)' : 'url(#cl-arr-idle)'}
                        />
                      )
                    })}

                    <text x="255" y="201" fill={isDark ? '#a1a1aa' : '#52525b'} fontSize="10.5" fontFamily="JetBrains Mono">
                      next
                    </text>
                    <text x="255" y="321" fill={isDark ? '#a1a1aa' : '#52525b'} fontSize="10.5" fontFamily="JetBrains Mono">
                      yes
                    </text>
                    <text x="116" y="246" fill={isDark ? '#a1a1aa' : '#52525b'} fontSize="10.5" fontFamily="JetBrains Mono">
                      no
                    </text>
                    <text x="424" y="295" fill={isDark ? '#a1a1aa' : '#52525b'} fontSize="10.5" fontFamily="JetBrains Mono">
                      done
                    </text>
                  </g>

                  <g>
                    {Object.values(NODES).map((node, idx) => {
                      const isNodeActive = currentStep.id === node.id
                      const ranCount = counts[node.id] || 0
                      const nodeFill = isNodeActive
                        ? isDark
                          ? '#ffffff'
                          : '#18181b'
                        : isDark
                        ? '#09090b'
                        : '#fffef0'
                      const nodeStroke = isNodeActive
                        ? isDark
                          ? '#ffffff'
                          : '#09090b'
                        : ranCount > 0
                        ? isDark
                          ? '#e4e4e7'
                          : '#18181b'
                        : isDark
                        ? '#71717a'
                        : '#3f3f46'
                      const nodeText = isNodeActive
                        ? isDark
                          ? '#000000'
                          : '#fdfbd8'
                        : isDark
                        ? '#f4f4f5'
                        : '#18181b'
                      const badgeText =
                        ranCount > 0
                          ? `×${ranCount}`
                          : node.id === 'loop'
                          ? demo.loopBadge
                          : null

                      return (
                        <g
                          key={node.id}
                          className="cl-fc-node-assemble"
                          style={{ animationDelay: `${idx * 105}ms` }}
                        >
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
                          {badgeText && node.id !== 'start' && node.id !== 'end' && (
                            <g transform={`translate(${node.cx + node.w / 2 - 16}, ${node.cy - node.h / 2 - 8})`}>
                              <rect
                                width="26"
                                height="16"
                                rx="4"
                                fill={isDark ? '#ffffff' : '#18181b'}
                              />
                              <text
                                x="13"
                                y="11.5"
                                textAnchor="middle"
                                fontSize="9.5"
                                fontWeight="bold"
                                fontFamily="JetBrains Mono"
                                fill={isDark ? '#000000' : '#fdfbd8'}
                              >
                                {badgeText}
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

        {/* 3. Features for Students */}
        <section id="features" className="py-16">
          <div className="mb-10 max-w-2xl space-y-2.5">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Built for students learning how programs think.
            </h2>
            <p className={`text-base leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-700'}`}>
              Everything from live AST diagramming to interactive terminal runs and Big-O complexity diagnostics—in one distraction-free studio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                num: '01',
                title: 'Static Time & Space Complexity',
                desc: 'Inspects Python AST and Tree-Sitter syntax trees to compute asymptotic Big-O bounds (O(1) to O(2ⁿ)) and highlight nested-loop bottlenecks right after your code runs.',
              },
              {
                num: '02',
                title: 'Live AST Flowchart Canvas',
                desc: 'Converts loops, conditionals, and I/O statements into standard flowchart shapes beside your code—complete with trackpad pinch-to-zoom and one-click SVG export.',
              },
              {
                num: '03',
                title: 'Zero-Setup 4-Language Runner',
                desc: 'Runs Python in ~15ms via in-browser Pyodide WebAssembly, and compiles C, C++, and Java with interactive PTY stdin/stdout and binary caching.',
              },
              {
                num: '04',
                title: 'GitHub & Local Folder Sync',
                desc: 'Open folders directly from Finder or File Manager, or import public GitHub repositories into your workspace with automatic language detection.',
              },
            ].map((feat) => (
              <div
                key={feat.num}
                className={`rounded-2xl border p-6 space-y-2.5 transition ${
                  isDark
                    ? 'bg-[#09090b]/95 border-white/[0.18] hover:border-white/35'
                    : 'bg-[#fffef0]/95 border-[#c9c396] shadow-xs hover:border-zinc-700'
                }`}
              >
                <span className={`text-xs cl-mono font-bold ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  {feat.num}
                </span>
                <h3 className="text-xl font-bold tracking-tight">{feat.title}</h3>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-700'}`}>
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className={isDark ? 'cl-hairline-dark' : 'cl-hairline-light'} />

        {/* 4. Time & Space Complexity Interactive Diagnostics */}
        <section id="complexity" className="py-16">
          <div className="mb-8 max-w-2xl space-y-2.5">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Instant Time &amp; Space Big-O diagnostics.
            </h2>
            <p className={`text-base leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-700'}`}>
              Select an algorithm below to inspect its worst-case Time and Space complexity, structural insight, and position on the Big-O spectrum.
            </p>
          </div>

          <div className={`rounded-2xl p-5 md:p-6 space-y-6 border ${panelClass}`}>
            <div
              className={`flex flex-wrap items-center justify-between gap-3 pb-4 border-b ${
                isDark ? 'border-white/[0.14]' : 'border-[#d0ca9f]'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                {COMPLEXITY_EXAMPLES.map((ex, idx) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => setActiveComplexityExample(idx)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs cl-mono cursor-pointer transition border ${
                      activeComplexityExample === idx
                        ? isDark
                          ? 'bg-zinc-100 text-black border-white font-semibold'
                          : 'bg-zinc-900 text-[#fdfbd8] border-zinc-900 font-semibold'
                        : isDark
                        ? 'bg-[#000000] text-zinc-400 border-white/[0.14] hover:text-zinc-200'
                        : 'bg-[#fdfbd8] text-zinc-700 border-[#cfc99e] hover:text-zinc-950'
                    }`}
                  >
                    {ex.title} ({ex.lang})
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  onLaunchStudio({
                    name: curEx.file,
                    language: curEx.langKey,
                    ext: curEx.ext,
                    code: curEx.code,
                  })
                }
                className={`px-3.5 py-1.5 rounded-lg text-xs cl-mono cursor-pointer transition border ${
                  isDark
                    ? 'border-white/[0.16] text-zinc-200 hover:bg-white/[0.08]'
                    : 'border-[#c9c396] text-zinc-800 hover:bg-[#f2eeb8]'
                }`}
              >
                Analyze in Studio →
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div
                className={`lg:col-span-7 rounded-xl overflow-hidden border ${
                  isDark ? 'bg-black/60 border-white/[0.14]' : 'bg-[#fdfbd8]/70 border-[#cfc99e]'
                }`}
              >
                <div
                  className={`flex items-center justify-between px-4 py-2.5 border-b text-xs cl-mono ${
                    isDark ? 'border-white/[0.14] text-zinc-400' : 'border-[#cfc99e] text-zinc-600'
                  }`}
                >
                  <span>{curEx.file}</span>
                  <span className={`font-semibold ${isDark ? 'text-zinc-200' : 'text-zinc-900'}`}>{curEx.lang}</span>
                </div>
                <pre className="p-4 cl-mono text-xs leading-relaxed overflow-x-auto whitespace-pre">
                  {curEx.code}
                </pre>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-4 rounded-xl space-y-1 border ${subCardClass}`}>
                    <span className={`text-[11px] cl-mono block ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      Time Complexity
                    </span>
                    <span className={`text-2xl font-bold cl-mono block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                      {curEx.time}
                    </span>
                    <span className={`text-[11px] block ${isDark ? 'text-zinc-500' : 'text-zinc-600'}`}>
                      Worst-case bound
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl space-y-1 border ${subCardClass}`}>
                    <span className={`text-[11px] cl-mono block ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      Space Complexity
                    </span>
                    <span className="text-2xl font-bold cl-mono block">{curEx.space}</span>
                    <span className={`text-[11px] block ${isDark ? 'text-zinc-500' : 'text-zinc-600'}`}>
                      Auxiliary memory
                    </span>
                  </div>
                </div>

                <div className={`p-4 rounded-xl text-xs space-y-1.5 border ${subCardClass}`}>
                  <span className="font-semibold block">AST Structural Insight</span>
                  <p className={`text-[13px] leading-relaxed ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    {curEx.insight}
                  </p>
                </div>

                <div className={`p-4 rounded-xl space-y-2.5 border ${subCardClass}`}>
                  <span className={`text-[11px] cl-mono block ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Big-O Spectrum
                  </span>
                  <div className="grid grid-cols-6 gap-1.5 text-center cl-mono text-[10px]">
                    {SPECTRUM_ITEMS.map((item, idx) => {
                      const isActive = curEx.spectrumIdx === idx
                      return (
                        <div
                          key={item.label}
                          className={`py-2 px-1 rounded-md border transition ${
                            isActive
                              ? isDark
                                ? 'bg-zinc-100 text-black border-white font-bold'
                                : 'bg-zinc-900 text-[#fdfbd8] border-zinc-900 font-bold'
                              : isDark
                              ? 'border-white/[0.1] text-zinc-400'
                              : 'border-[#c9c396] text-zinc-700'
                          }`}
                        >
                          <div className="truncate">{item.label}</div>
                          <div className="text-[9px] opacity-70">{item.tag}</div>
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

        {/* 5. Color Customization Showcase: 36 Larger Well-Spaced Boxes + 1 Live Studio Preview */}
        <section id="themes" className="py-16 space-y-8">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              36 Studio color presets, live previewed.
            </h2>
            <p className={`text-base leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-700'}`}>
              Pick any preset below to preview how the editor and runner adapt—or switch anytime inside the Studio with{' '}
              <kbd className="px-1.5 py-0.5 rounded border border-current/25 cl-mono text-xs">⌘P</kbd> /{' '}
              <kbd className="px-1.5 py-0.5 rounded border border-current/25 cl-mono text-xs">Ctrl+P</kbd>.
            </p>
          </div>

          {/* Live Studio Example Preview */}
          <div
            className="rounded-2xl overflow-hidden border transition-all duration-300 shadow-lg"
            style={{
              backgroundColor: activePal.surface,
              borderColor: activePal.border,
              color: activePal.text,
            }}
          >
            <div
              className="px-5 py-3 flex items-center justify-between text-xs cl-mono"
              style={{ borderBottom: `1px solid ${activePal.border}` }}
            >
              <div className="flex items-center gap-3">
                <span className="font-semibold" style={{ color: activePal.text }}>
                  two_sum.py
                </span>
                <span style={{ color: activePal.muted }}>Live Studio Preview · {activePal.name}</span>
              </div>
              <button
                type="button"
                onClick={() => onLaunchStudio()}
                className="px-3 py-1 rounded-md font-semibold text-white cursor-pointer"
                style={{ backgroundColor: activePal.accent }}
              >
                Open with Theme
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12">
              <pre
                className="md:col-span-7 p-5 cl-mono text-xs sm:text-[13px] leading-6 overflow-x-auto"
                style={{ backgroundColor: activePal.bg }}
              >
                <div>
                  <span style={{ color: activePal.keyword }}>def</span> two_sum(nums, target):
                </div>
                <div style={{ color: activePal.muted }}>    # O(n) hash map lookup</div>
                <div>    seen = &#123;&#125;</div>
                <div>
                  {'    '}
                  <span style={{ color: activePal.keyword }}>for</span> i, x{' '}
                  <span style={{ color: activePal.keyword }}>in</span> enumerate(nums):
                </div>
                <div className="px-2 -mx-2 rounded" style={{ backgroundColor: activePal.activeLine }}>
                  {'        '}
                  <span style={{ color: activePal.keyword }}>if</span> target - x{' '}
                  <span style={{ color: activePal.keyword }}>in</span> seen:{' '}
                  <span style={{ color: activePal.keyword }}>return</span> [seen[target - x], i]
                </div>
                <div>        seen[x] = i</div>
              </pre>
              <div
                className="md:col-span-5 p-5 cl-mono text-xs space-y-2 flex flex-col justify-between"
                style={{
                  backgroundColor: activePal.surface,
                  borderLeft: `1px solid ${activePal.border}`,
                }}
              >
                <div className="space-y-1.5">
                  <div style={{ color: activePal.muted }}>TERMINAL OUTPUT</div>
                  <div style={{ color: activePal.text }}>[0, 1]</div>
                  <div style={{ color: activePal.accent }}>Time: O(n) · Space: O(n)</div>
                </div>
                <div className="pt-3 flex items-center gap-2 text-[11px]" style={{ color: activePal.muted }}>
                  <span
                    className="inline-block w-3 h-3 rounded-full"
                    style={{ backgroundColor: activePal.accent }}
                  />
                  <span>Active preset saved to Studio</span>
                </div>
              </div>
            </div>
          </div>

          {/* 36 Larger Well-Spaced Preset Boxes */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {CODELENS_PALETTES.map((p) => {
              const active = previewPalette === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPreviewPalette(p.id)
                    try {
                      localStorage.setItem('codelens:studio_palette', p.id)
                    } catch (_) {}
                  }}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition flex flex-col gap-2.5 ${
                    active
                      ? 'ring-2 ring-offset-1'
                      : isDark
                      ? 'bg-[#09090b] border-white/[0.14] hover:border-white/35'
                      : 'bg-[#fffef0] border-[#c9c396] hover:border-zinc-700'
                  }`}
                  style={
                    active
                      ? {
                          borderColor: p.accent,
                          backgroundColor: isDark ? '#111115' : '#ffffff',
                          ringColor: p.accent,
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-4 h-4 rounded border"
                        style={{ backgroundColor: p.bg, borderColor: p.border }}
                      />
                      <span
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: p.accent }}
                      />
                      <span
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: p.keyword }}
                      />
                    </div>
                    {active && (
                      <span
                        className="text-[10px] cl-mono font-bold px-1.5 py-0.5 rounded"
                        style={{ backgroundColor: `${p.accent}22`, color: p.accent }}
                      >
                        Active
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold tracking-tight truncate">{p.name}</div>
                </button>
              )
            })}
          </div>
        </section>

        <div className={isDark ? 'cl-hairline-dark' : 'cl-hairline-light'} />

        {/* 6. Latest Releases (Last 5 visible + Show more) */}
        <section id="releases" className="py-16">
          <div className="mb-8 max-w-2xl space-y-2.5">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Latest Releases</h2>
            <p className={`text-base leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-700'}`}>
              A concise log of what was added and fixed in CodeLens Studio since day one.
            </p>
          </div>

          <div className={`relative pl-6 space-y-3 border-l ${isDark ? 'border-white/[0.16]' : 'border-[#c9c396]'}`}>
            {visibleReleases.map((rel) => {
              const isOpen = !!expandedReleases[rel.version]
              return (
                <div key={rel.version} className="relative">
                  <span
                    className={`absolute -left-[29px] top-4 w-2.5 h-2.5 rounded-full border ${
                      isOpen
                        ? isDark
                          ? 'bg-white border-black'
                          : 'bg-zinc-900 border-[#fdfbd8]'
                        : isDark
                        ? 'bg-zinc-700 border-black'
                        : 'bg-[#b5af82] border-[#fdfbd8]'
                    }`}
                  />
                  <div
                    className={`rounded-xl border transition ${
                      isDark
                        ? 'bg-[#09090b]/95 border-white/[0.18] hover:border-white/30'
                        : 'bg-[#fffef0] border-[#c9c396] shadow-xs hover:border-zinc-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedReleases((prev) => ({ ...prev, [rel.version]: !prev[rel.version] }))
                      }
                      className="w-full px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] cl-mono font-bold border shrink-0 ${
                            isDark
                              ? 'bg-white/[0.08] border-white/15 text-white'
                              : 'bg-[#f3efc0] border-[#c9c396] text-zinc-900'
                          }`}
                        >
                          {rel.version}
                        </span>
                        <h3 className="text-sm font-semibold tracking-tight truncate">{rel.title}</h3>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`text-xs cl-mono ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                          {rel.date}
                        </span>
                        <span className={`text-xs cl-mono ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                          {isOpen ? '−' : '+'}
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div
                        className={`px-4 pb-4 pt-2 space-y-2 text-xs sm:text-[13px] leading-relaxed border-t ${
                          isDark ? 'border-white/[0.08]' : 'border-[#d6d0a6]'
                        }`}
                      >
                        {rel.added && (
                          <div className="flex items-start gap-2.5">
                            <span className={`cl-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-700/10 text-emerald-800'}`}>
                              Added
                            </span>
                            <span className={isDark ? 'text-zinc-300' : 'text-zinc-800'}>{rel.added}</span>
                          </div>
                        )}
                        {rel.fixed && (
                          <div className="flex items-start gap-2.5">
                            <span className={`cl-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${isDark ? 'bg-sky-500/15 text-sky-400' : 'bg-sky-700/10 text-sky-800'}`}>
                              Fixed
                            </span>
                            <span className={isDark ? 'text-zinc-300' : 'text-zinc-800'}>{rel.fixed}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {CODELENS_RELEASES.length > 5 && (
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setShowAllReleases((s) => !s)}
                className={`px-4 py-2 rounded-lg text-xs cl-mono font-semibold border cursor-pointer transition ${
                  isDark
                    ? 'bg-[#09090b] border-white/[0.18] hover:border-white/35 text-zinc-200'
                    : 'bg-[#fffef0] border-[#c9c396] hover:border-zinc-700 text-zinc-900'
                }`}
              >
                {showAllReleases ? 'Show less' : `Show more (${CODELENS_RELEASES.length - 5} earlier releases)`}
              </button>
            </div>
          )}
        </section>

        <div className={isDark ? 'cl-hairline-dark' : 'cl-hairline-light'} />

        {/* 7. Bottom CTA */}
        <section className="py-20 text-center max-w-2xl mx-auto space-y-5">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Ready to see how your code flows?
          </h2>
          <p className={`text-base ${isDark ? 'text-zinc-400' : 'text-zinc-700'}`}>
            Zero setup required. Start writing Python, C, C++, or Java in seconds.
          </p>
          <div>
            <button
              type="button"
              onClick={() => onLaunchStudio()}
              className={`px-7 py-3 rounded-xl text-sm font-semibold cursor-pointer transition border ${
                isDark
                  ? 'bg-zinc-100 hover:bg-white text-black border-white/20'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-[#fdfbd8] border-zinc-900'
              }`}
            >
              Launch Studio
            </button>
          </div>
        </section>
      </main>

      <footer
        className={`relative z-10 border-t ${
          isDark ? 'border-white/[0.16] bg-[#000000]/85' : 'border-[#d0ca9f] bg-[#fdfbd8]/90'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs cl-mono">
          <div className="flex items-center gap-2.5">
            <CodeLensLogo size={18} className={isDark ? 'text-zinc-200' : 'text-zinc-900'} />
            <span className="font-semibold">CodeLens Studio</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#workbench" className={isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-700 hover:text-zinc-950'}>
              Workbench
            </a>
            <a href="#features" className={isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-700 hover:text-zinc-950'}>
              Features
            </a>
            <a href="#complexity" className={isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-700 hover:text-zinc-950'}>
              Complexity
            </a>
            <a href="#themes" className={isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-700 hover:text-zinc-950'}>
              Themes
            </a>
            <a href="#releases" className={isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-700 hover:text-zinc-950'}>
              Releases
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
