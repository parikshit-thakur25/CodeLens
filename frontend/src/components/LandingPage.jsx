import React, { useState, useEffect, useRef } from 'react'
import '../styles/codelens-crafted.css'
import { CODELENS_PALETTES, STUDIO_PALETTES_MAP } from '../data/palettes'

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
    setMorphColor(isDark ? '#fdfbd8' : '#0B0B0E')
    setMorphKey((k) => k + 1)
    if (onToggleTheme) {
      onToggleTheme()
    } else {
      setLocalTheme((t) => (t === 'dark' ? 'light' : 'dark'))
    }
  }

  const handleLogoScrollTop = () => {
    const startY = window.scrollY || window.pageYOffset || 0
    if (startY <= 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const duration = 500
    const startTime = performance.now()
    const step = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      window.scrollTo({ top: Math.round(startY * (1 - progress)), behavior: 'instant' })
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  // Interactive workbench state: -1 = idle (all boxes unselected), 0..N-1 = active step
  const [selectedLang, setSelectedLang] = useState('py')
  const [stepIdx, setStepIdx] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [assemblyKey, setAssemblyKey] = useState(0)

  // Complexity section state
  const [activeComplexityExample, setActiveComplexityExample] = useState(0)

  // Delay trace auto-run until flowchart box assembly completes (~2.35s)
  const assemblyTimerRef = React.useRef(null)
  useEffect(() => {
    return () => {
      if (assemblyTimerRef.current) clearTimeout(assemblyTimerRef.current)
    }
  }, [])

  const handleSelectDemoLang = (langKey) => {
    if (assemblyTimerRef.current) clearTimeout(assemblyTimerRef.current)
    setSelectedLang(langKey)
    setStepIdx(-1)
    setIsPlaying(false)
    setAssemblyKey((k) => k + 1)
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2350
    assemblyTimerRef.current = setTimeout(() => {
      setStepIdx(0)
      setIsPlaying(true)
    }, delay)
  }

  // Active navbar section tracking (scroll + click)
  const [activeSection, setActiveSection] = useState('workbench')

  useEffect(() => {
    const ids = ['workbench', 'features', 'complexity', 'themes']
    const onScroll = () => {
      const y = window.scrollY || 0
      if (y < 140) {
        setActiveSection('workbench')
        return
      }
      let current = 'workbench'
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= 180) current = id
      }
      setActiveSection(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // 36 Theme palettes state
  const [previewPalette, setPreviewPalette] = useState('monochrome')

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
    } catch (_) { }
  }, [theme])

  // Spatial keyboard navigation (Arrow Left/Right/Up/Down across buttons & boxes, Enter to click, Esc to clear)
  const lastNavElRef = React.useRef(null)
  useEffect(() => {
    const onFocusOrClick = (e) => {
      const target = e.target?.closest?.('button:not(:disabled), a[href]')
      if (target) lastNavElRef.current = target
    }

    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const tag = (e.target?.tagName || '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return

      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        const candidates = Array.from(document.querySelectorAll('button:not(:disabled), a[href]')).filter((el) => {
          const r = el.getBoundingClientRect()
          return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'
        })
        if (candidates.length === 0) return

        const active = document.activeElement
        let curEl = candidates.includes(active) ? active : null
        if (!curEl && lastNavElRef.current && candidates.includes(lastNavElRef.current)) {
          curEl = lastNavElRef.current
        }

        e.preventDefault()

        if (!curEl) {
          const inView = candidates.find((el) => {
            const r = el.getBoundingClientRect()
            return r.top >= 0 && r.bottom <= window.innerHeight
          }) || candidates[0]
          lastNavElRef.current = inView
          inView.focus({ preventScroll: true })
          inView.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
          return
        }

        const curRect = curEl.getBoundingClientRect()
        const cx = curRect.left + curRect.width / 2
        const cy = curRect.top + curRect.height / 2

        let best = null
        let bestScore = Infinity

        for (const el of candidates) {
          if (el === curEl) continue
          const r = el.getBoundingClientRect()
          const ex = r.left + r.width / 2
          const ey = r.top + r.height / 2
          const dx = ex - cx
          const dy = ey - cy

          if (e.key === 'ArrowRight') {
            if (dx <= 6) continue
            const sameRow = Math.abs(dy) <= 36
            const score = (sameRow ? 0 : 10000) + dx + Math.abs(dy) * 2.5
            if (score < bestScore) { bestScore = score; best = el }
          } else if (e.key === 'ArrowLeft') {
            if (dx >= -6) continue
            const sameRow = Math.abs(dy) <= 36
            const score = (sameRow ? 0 : 10000) + Math.abs(dx) + Math.abs(dy) * 2.5
            if (score < bestScore) { bestScore = score; best = el }
          } else if (e.key === 'ArrowDown') {
            if (dy <= 10) continue
            const score = dy + Math.abs(dx) * 0.45
            if (score < bestScore) { bestScore = score; best = el }
          } else if (e.key === 'ArrowUp') {
            if (dy >= -10) continue
            const score = Math.abs(dy) + Math.abs(dx) * 0.45
            if (score < bestScore) { bestScore = score; best = el }
          }
        }

        if (best) {
          lastNavElRef.current = best
          best.focus({ preventScroll: true })
          best.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        }
        return
      }

      if (e.key === 'Enter' && document.activeElement?.dataset?.kbTab === 'true') {
        const el = document.activeElement
        lastNavElRef.current = el
        requestAnimationFrame(() => el.blur())
        return
      }

      if (e.key === 'Escape') {
        lastNavElRef.current = null
        if (document.activeElement && document.activeElement !== document.body) {
          document.activeElement.blur()
        }
        setIsPlaying(false)
        setStepIdx(-1)
      } else if (e.key === 'Home') {
        lastNavElRef.current = null
        e.preventDefault()
        handleLogoScrollTop()
      }
    }

    window.addEventListener('focusin', onFocusOrClick)
    window.addEventListener('click', onFocusOrClick)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('focusin', onFocusOrClick)
      window.removeEventListener('click', onFocusOrClick)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const NODES = {
    start: { id: 'start', cx: 245, cy: 26, w: 96, h: 32, type: 'term', label: 'Start' },
    init: { id: 'init', cx: 245, cy: 88, w: 152, h: 38, type: 'proc', label: demo.labels.init },
    loop: { id: 'loop', cx: 245, cy: 158, w: 204, h: 44, type: 'loop', label: demo.labels.loop },
    test: { id: 'test', cx: 245, cy: 258, w: 164, h: 86, type: 'dec', label: demo.labels.test },
    update: { id: 'update', cx: 245, cy: 354, w: 148, h: 38, type: 'proc', label: demo.labels.update },
    out: { id: 'out', cx: 245, cy: 436, w: selectedLang === 'java' ? 202 : 162, h: 38, type: 'io', label: demo.labels.out },
    end: { id: 'end', cx: 245, cy: 504, w: 96, h: 32, type: 'term', label: 'Stop' },
  }

  // Straight branching/vertical edges with gentle rounded-wave turns
  const FLOW_EDGES = [
    { d: 'M245 42 L245 69', key: 'start>init' },
    { d: 'M245 107 L245 136', key: 'init>loop' },
    { d: 'M245 180 L245 215', key: 'loop>test' },
    { d: 'M245 301 L245 335', key: 'test>update' },
    {
      d: 'M163 258 L108 258 Q92 258 92 242 L92 174 Q92 158 108 158 L143 158',
      key: 'test>loop',
    },
    {
      d: 'M245 373 L245 377 Q245 389 233 389 L68 389 Q52 389 52 373 L52 138 Q52 122 68 122 L244 122',
      key: 'update>loop',
    },
    {
      d: 'M347 158 L400 158 Q416 158 416 174 L416 385 Q416 401 400 401 L261 401 Q245 401 245 411 L245 417',
      key: 'loop>out',
    },
    { d: 'M245 455 L245 488', key: 'out>end' },
  ]

  const curEx = COMPLEXITY_EXAMPLES[activeComplexityExample]
  const activePal = STUDIO_PALETTES_MAP[previewPalette] || CODELENS_PALETTES[0]

  // Cream Light Mode (#fdfbd8) vs Deep Matte Obsidian Dark Mode (#121214)
  const pageClass = isDark ? 'bg-[#121214] text-zinc-50' : 'bg-[#fdfbd8] text-zinc-900'
  const panelClass = isDark
    ? 'cl-panel-dark border-white/[0.16] bg-[#0a0a0c]/95 shadow-lg'
    : 'cl-panel-light border-[#c9c396] bg-[#fffef0]/95 shadow-sm'
  const subCardClass = isDark
    ? 'bg-[#18181b]/90 border-white/[0.12]'
    : 'bg-[#f6f3c5]/80 border-[#cfc99e]'

  return (
    <div className={`cl-landing relative min-h-screen ${pageClass}`}>
      <DotMatrixBackground isDark={isDark} />

      {/* Morphing Wrap Wipe Overlay on Theme Switch */}
      {morphColor && (
        <div
          key={morphKey}
          className="cl-theme-morph-overlay fixed inset-0 z-0 pointer-events-none"
          style={{ backgroundColor: morphColor }}
          aria-hidden="true"
        />
      )}

      {/* Top Header: Inset Left Logo+Name, Right Launch Studio + Morphing Theme Toggle */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-[background-color,border-color] duration-500 ${isDark ? 'bg-[#121214]/90 border-white/[0.12]' : 'bg-[#fdfbd8]/90 border-[#d0ca9f]'
          }`}
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleLogoScrollTop}
            aria-label="Scroll to top of CodeLens"
            className="flex items-center gap-2.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <CodeLensLogo
              size={26}
              className={`transition-transform duration-200 group-hover:-translate-y-0.5 ${isDark ? 'text-zinc-100' : 'text-zinc-900'
                }`}
            />
            <span className="font-bold text-lg tracking-tight">CodeLens</span>
          </button>

          <nav className="hidden lg:flex items-center gap-1 text-xs cl-mono">
            {[
              { id: 'workbench', href: '#workbench', label: 'Demo' },
              { id: 'features', href: '#features', label: 'Features' },
              { id: 'complexity', href: '#complexity', label: 'Complexity' },
              { id: 'themes', href: '#themes', label: 'Themes' },
            ].map((item) => {
              const isCur = activeSection === item.id
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setActiveSection(item.id)}
                  className={`px-3 py-1.5 rounded-md transition ${isCur
                    ? isDark
                      ? 'text-white font-bold'
                      : 'text-black font-bold'
                    : isDark
                      ? 'text-[#71717A] hover:text-zinc-200 hover:bg-white/[0.06]'
                      : 'text-zinc-500 hover:text-zinc-900 hover:bg-black/[0.05]'
                    }`}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onLaunchStudio()}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition active:scale-[0.98] border ${isDark
                ? 'bg-transparent hover:bg-white/[0.08] text-[#F4F4F5] border-white/75'
                : 'bg-transparent hover:bg-zinc-900/[0.06] text-zinc-900 border-zinc-900'
                }`}
            >
              Launch Studio
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isDark ? 'Switch to cream light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to cream light mode' : 'Switch to dark mode'}
              className={`relative w-9 h-9 rounded-lg border cursor-pointer flex items-center justify-center overflow-hidden transition-colors duration-300 ${isDark
                ? 'border-[#222228] bg-[#141418] hover:bg-[#1e1e24] text-[#F4F4F5]'
                : 'border-[#c9c396] bg-[#fffef0] hover:bg-[#f4f0be] text-zinc-900'
                }`}
            >
              <span
                className={`absolute transition-all duration-300 ${isDark ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0'
                  }`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="4.5" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" strokeLinecap="round" />
                </svg>
              </span>
              <span
                className={`absolute transition-all duration-300 ${isDark ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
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

      <main className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Full-Viewport First Fold: Hero + Interactive Workbench */}
        <div className="min-h-[calc(100vh-3.5rem)] flex flex-col justify-center py-3 sm:py-4">
          {/* 1. Hero Introductory Text */}
          <section className="pt-1 pb-4 max-w-4xl space-y-2.5">
            <h1 className="text-3xl sm:text-4xl md:text-[44px] font-bold tracking-[-0.035em] leading-[1.06]">
              Write code. Watch flowcharts assemble{' '}
              <span className={isDark ? 'text-[#71717A]' : 'text-zinc-600'}>
                with instant Time &amp; Space Big-O.
              </span>
            </h1>

            <p className={`text-sm sm:text-[15px] leading-relaxed max-w-2xl ${isDark ? 'text-[#71717A]' : 'text-zinc-700'}`}>
              Built for students learning algorithms in Python, C, C++, and Java—trace every branch, inspect loop iterations, and see Time &amp; Space Big-O complexity before you even run.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <button
                type="button"
                onClick={() => onLaunchStudio()}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition border ${isDark
                  ? 'bg-[#059669] hover:bg-[#10b981] text-[#F4F4F5] border-[#10b981]/50'
                  : 'bg-[#064e3b] hover:bg-[#065f46] text-[#fdfbd8] border-[#064e3b]'
                  }`}
              >
                Launch Studio
              </button>
            </div>
          </section>

          {/* 2. Hero Split View: Left Code + Right Assembling Interactive Flowchart */}
          <section id="workbench" className="pb-1">
            <div className={`rounded-2xl overflow-hidden border ${panelClass}`}>
              {/* Toolbar */}
              <div
                className={`px-4 py-2 flex flex-wrap items-center justify-between gap-3 border-b ${isDark ? 'border-[#222228]' : 'border-[#d0ca9f]'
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
                        data-kb-tab="true"
                        onClick={() => handleSelectDemoLang(langKey)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs cl-mono cursor-pointer transition ${active
                          ? isDark
                            ? 'bg-[#141418] text-white border-2 border-white font-bold'
                            : 'bg-transparent text-black border-2 border-black font-bold'
                          : isDark
                            ? 'bg-[#050507] text-[#71717A] border border-[#222228] hover:text-[#F4F4F5]'
                            : 'bg-[#fdfbd8] text-zinc-600 border border-[#cfc99e] hover:text-zinc-950'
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
                      if (assemblyTimerRef.current) clearTimeout(assemblyTimerRef.current)
                      if (stepIdx < 0 || stepIdx >= STEPS.length - 1) {
                        setStepIdx(0)
                        setIsPlaying(true)
                      } else {
                        setIsPlaying(!isPlaying)
                      }
                    }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition border-[1.5px] ${isDark
                      ? 'bg-transparent hover:bg-white/[0.08] text-[#F4F4F5] border-[#F4F4F5]'
                      : 'bg-transparent hover:bg-zinc-900/[0.06] text-zinc-900 border-zinc-900'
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
                    className={`px-2.5 py-1.5 rounded-lg border text-xs cl-mono cursor-pointer disabled:opacity-40 transition ${isDark ? 'border-white/[0.16] bg-[#18181b] hover:bg-[#27272a] text-zinc-100' : 'border-[#c9c396] bg-[#fdfbd8] hover:bg-[#f2eeb8]'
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
                    className={`px-2.5 py-1.5 rounded-lg border text-xs cl-mono cursor-pointer disabled:opacity-40 transition ${isDark ? 'border-white/[0.16] bg-[#18181b] hover:bg-[#27272a] text-zinc-100' : 'border-[#c9c396] bg-[#fdfbd8] hover:bg-[#f2eeb8]'
                      }`}
                    title="Step Forward"
                  >
                    →
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (assemblyTimerRef.current) clearTimeout(assemblyTimerRef.current)
                      setStepIdx(0)
                      setIsPlaying(true)
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs cl-mono cursor-pointer transition ${isDark ? 'border-white/[0.16] bg-[#18181b] hover:bg-[#27272a] text-zinc-100' : 'border-[#c9c396] bg-[#fdfbd8] hover:bg-[#f2eeb8]'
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
                  className={`md:col-span-6 flex flex-col justify-between ${isDark ? 'bg-black/50 md:border-r md:border-white/[0.14]' : 'bg-[#fdfbd8]/65 md:border-r md:border-[#d0ca9f]'
                    }`}
                >
                  <div className="p-5 sm:p-6 space-y-1.5 cl-mono text-[13.5px] sm:text-[14px] leading-6 sm:leading-7 overflow-x-auto">
                    {demo.lines.map((ln) => {
                      const isLineActive = ln.node && ln.node === currentStep.id
                      const hitCount = ln.node ? counts[ln.node] || 0 : 0
                      return (
                        <div
                          key={ln.num}
                          className={`flex items-center justify-between px-3 py-0.5 rounded-md transition-colors ${isLineActive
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
                              className={`w-4 text-right text-[11px] select-none ${isLineActive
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
                              className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${isLineActive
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
                    className={`p-4 border-t space-y-1.5 ${isDark ? 'border-white/[0.12]' : 'border-[#d0ca9f]'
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
                  className={`md:col-span-6 p-4 flex items-center justify-center overflow-hidden ${isDark ? 'cl-drafting-dark' : 'cl-drafting-light'
                    }`}
                >
                  <svg
                    key={assemblyKey}
                    className="w-full max-w-[440px] max-h-[400px] h-auto overflow-visible"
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
                            style={{ animationDelay: `${520 + idx * 200}ms` }}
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
                            style={{ animationDelay: `${idx * 250}ms` }}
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
        </div>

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

          <div className={`border-y divide-y ${isDark ? 'border-[#222228] divide-[#222228]' : 'border-[#d0ca9f] divide-[#d0ca9f]'}`}>
            {[
              {
                num: '01',
                title: 'Time & Space Complexity',
                desc: 'Inspects Python AST and Tree-Sitter syntax trees to compute asymptotic Big-O bounds (O(1) to O(2ⁿ)) and highlight nested-loop bottlenecks right after your code runs.',
                specs: ['Time: O(n log n)', 'Space: O(n)', 'Loop Bottlenecks'],
              },
              {
                num: '02',
                title: 'Live AST Flowchart Canvas',
                desc: 'Converts loops, conditionals, and I/O statements into standard flowchart shapes beside your code—complete with trackpad pinch-to-zoom and one-click SVG export.',
                specs: ['Hexagon Loops', 'Diamond Branches', 'SVG Export'],
              },
              {
                num: '03',
                title: 'Zero-Setup 4-Language Runner',
                desc: 'Runs Python in ~15ms via in-browser Pyodide WebAssembly, and compiles C, C++, and Java with interactive PTY stdin/stdout and binary caching.',
                specs: ['Python 3.12 (~15ms)', 'C (GCC 13)', 'C++ 20', 'Java 21'],
              },
              {
                num: '04',
                title: 'GitHub & Local Folder Sync',
                desc: 'Open folders directly from Finder or File Manager, or import public GitHub repositories into your workspace with automatic language detection.',
                specs: ['Finder / File Manager', 'GitHub Repo Import', 'Auto Detect'],
              },
            ].map((item) => (
              <div
                key={item.num}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 py-7 items-baseline"
              >
                <div className={`md:col-span-1 text-xs cl-mono font-bold ${isDark ? 'text-[#71717A]' : 'text-zinc-600'}`}>
                  {item.num}
                </div>
                <h3 className="md:col-span-4 text-xl font-bold tracking-tight">
                  {item.title}
                </h3>
                <div className="md:col-span-7 space-y-3">
                  <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-[#71717A]' : 'text-zinc-700'}`}>
                    {item.desc}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.specs.map((s) => (
                      <span
                        key={s}
                        className={`px-2.5 py-1 rounded-md text-[11px] cl-mono border ${isDark
                          ? 'bg-[#141418] border-[#222228] text-[#F4F4F5]'
                          : 'bg-[#fffef0] border-[#c9c396] text-zinc-900'
                          }`}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className={isDark ? 'cl-hairline-dark' : 'cl-hairline-light'} />

        {/* 4. Time & Space Complexity Interactive Diagnostics */}
        <section id="complexity" className="py-16">
          <div className="mb-8 max-w-2xl space-y-2.5">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Instant Time &amp; Space Big-O check.
            </h2>
            <p className={`text-base leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-700'}`}>
              Select an algorithm below to inspect its worst-case Time and Space complexity, structural insight, and position on the Big-O spectrum.
            </p>
          </div>

          <div className={`rounded-2xl p-5 md:p-6 space-y-6 border ${panelClass}`}>
            <div
              className={`flex flex-wrap items-center justify-between gap-3 pb-4 border-b ${isDark ? 'border-white/[0.14]' : 'border-[#d0ca9f]'
                }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                {COMPLEXITY_EXAMPLES.map((ex, idx) => (
                  <button
                    key={ex.id}
                    type="button"
                    data-kb-tab="true"
                    onClick={() => setActiveComplexityExample(idx)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs cl-mono cursor-pointer transition ${activeComplexityExample === idx
                      ? isDark
                        ? 'bg-transparent text-white border-2 border-white font-bold'
                        : 'bg-transparent text-black border-2 border-black font-bold'
                      : isDark
                        ? 'bg-[#050507] text-[#71717A] border border-[#222228] hover:text-[#F4F4F5]'
                        : 'bg-[#fdfbd8] text-zinc-700 border border-[#cfc99e] hover:text-zinc-950'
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
                className={`px-3.5 py-1.5 rounded-lg text-xs cl-mono cursor-pointer transition border ${isDark
                  ? 'border-white/[0.16] text-zinc-200 hover:bg-white/[0.08]'
                  : 'border-[#c9c396] text-zinc-800 hover:bg-[#f2eeb8]'
                  }`}
              >
                Analyze in Studio →
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div
                className={`lg:col-span-7 rounded-xl overflow-hidden border ${isDark ? 'bg-black/60 border-white/[0.14]' : 'bg-[#fdfbd8]/70 border-[#cfc99e]'
                  }`}
              >
                <div
                  className={`flex items-center justify-between px-4 py-2.5 border-b text-xs cl-mono ${isDark ? 'border-white/[0.14] text-zinc-400' : 'border-[#cfc99e] text-zinc-600'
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
                          className={`py-2 px-1 rounded-md transition ${isActive
                            ? isDark
                              ? 'bg-transparent text-white border-2 border-white font-bold'
                              : 'bg-transparent text-black border-2 border-black font-bold'
                            : isDark
                              ? 'border border-[#222228] text-[#71717A]'
                              : 'border border-[#c9c396] text-zinc-700'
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

        {/* 5. Color Customization Showcase: 25 Larger Well-Spaced Boxes + 1 Live Studio Preview */}
        <section id="themes" className="py-16 space-y-8">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              25 Studio colors, live previewed.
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
              <span className="text-[11px]" style={{ color: activePal.accent }}>
                {activePal.name}
              </span>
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

          {/* 25 Color Presets in a Symmetrical 5x5 Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {CODELENS_PALETTES.map((p) => {
              const active = previewPalette === p.id
              return (
                <div key={p.id} className="relative">
                  <button
                    type="button"
                    data-kb-tab="true"
                    onClick={() => {
                      setPreviewPalette(p.id)
                      try {
                        localStorage.setItem('codelens:studio_palette', p.id)
                      } catch (_) { }
                    }}
                    className={`w-full p-3.5 rounded-xl border text-left cursor-pointer transition flex flex-col gap-2.5 backdrop-blur-[2px] ${active
                      ? 'border-2'
                      : isDark
                        ? 'bg-[#0B0B0E]/45 border-[#222228] hover:border-[#3f3f4a] hover:bg-[#141418]/70'
                        : 'bg-[#fdfbd8]/40 border-[#c9c396]/80 hover:border-zinc-800 hover:bg-[#fdfbd8]/75'
                      }`}
                    style={
                      active
                        ? {
                          borderColor: p.accent,
                          backgroundColor: isDark ? 'rgba(20, 20, 24, 0.88)' : 'rgba(255, 254, 240, 0.88)',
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
                    <div className={`text-xs font-semibold tracking-tight truncate ${active ? 'pr-7' : ''}`}>{p.name}</div>
                  </button>

                  {active && (
                    <button
                      type="button"
                      onClick={() => onLaunchStudio()}
                      title={`Open Studio with ${p.name}`}
                      aria-label={`Open Studio with ${p.name}`}
                      className="absolute bottom-2.5 right-2.5 w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold cursor-pointer shadow-sm transition-transform hover:translate-x-0.5"
                      style={{
                        backgroundColor: p.accent,
                        color: ['monochrome', 'graphite', 'platinum', 'obsidian', 'solar', 'lime', 'aurora', 'amber', 'mint', 'teal', 'cyan', 'arctic', 'steel'].includes(p.id)
                          ? '#09090b'
                          : '#ffffff',
                      }}
                    >
                      →
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </section>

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
              className={`px-7 py-3 rounded-xl text-sm font-semibold cursor-pointer transition border ${isDark
                ? 'bg-[#059669] hover:bg-[#10b981] text-[#F4F4F5] border-[#10b981]/50'
                : 'bg-[#064e3b] hover:bg-[#065f46] text-[#fdfbd8] border-[#064e3b]'
                }`}
            >
              Launch Studio
            </button>
          </div>
        </section>
      </main>

      <footer
        className={`relative z-10 border-t ${isDark ? 'border-white/[0.12] bg-[#121214]/90' : 'border-[#d0ca9f] bg-[#fdfbd8]/90'
          }`}
      >
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs cl-mono">
          <div className="flex items-center gap-2.5">
            <CodeLensLogo size={18} className={isDark ? 'text-zinc-200' : 'text-zinc-900'} />
            <span className="font-semibold">CodeLens Studio</span>
          </div>
          <button
            type="button"
            onClick={handleLogoScrollTop}
            className={`text-xs cl-mono cursor-pointer transition ${isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-700 hover:text-zinc-950'}`}
          >
            Back to top ↑
          </button>
        </div>
      </footer>
    </div>
  )
}
