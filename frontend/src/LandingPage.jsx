import React, { useState, useEffect, useRef } from 'react'

export default function LandingPage({ onLaunchStudio }) {
  // Video Mode: 'interactive' (simulated live video) or 'media' (HTML5 video player)
  const [videoMode, setVideoMode] = useState('interactive')
  const [customVideoUrl, setCustomVideoUrl] = useState('')
  const [isPlaying, setIsPlaying] = useState(true)
  const [playbackSpeed, setPlaybackSpeed] = useState(1) // 1x, 1.5x, 2x
  const [currentStep, setCurrentStep] = useState(0) // 0: Code, 1: STDIN, 2: Run, 3: Diagnostics
  const [progress, setProgress] = useState(25) // 0 - 100%
  const [videoSeconds, setVideoSeconds] = useState(12) // out of 48s total
  const [isCopied, setIsCopied] = useState(false)

  const TOTAL_DURATION = 48 // 48 seconds total tutorial walkthrough

  const TUTORIAL_STEPS = [
    {
      id: 0,
      timestamp: '0:00 - 0:12',
      name: '1. Write or Paste Code',
      badge: 'Monaco Editor',
      title: 'Choose your language and write code',
      desc: 'Pick C++ 20, Python 3.12, C, or Java 21. Multi-tab file explorer allows organizing header and source files with VS Code keybindings.',
      activeTab: 'p.cpp',
      highlightArea: 'editor',
    },
    {
      id: 1,
      timestamp: '0:12 - 0:24',
      name: '2. Provide STDIN Input',
      badge: 'Interactive Input',
      title: 'Pass interactive keyboard inputs',
      desc: 'Click the "❯ Input" toggle button below the editor to supply custom arguments, multi-line test cases, or standard input streams (cin, scanf, input()).',
      activeTab: 'stdin',
      highlightArea: 'input',
    },
    {
      id: 2,
      timestamp: '0:24 - 0:36',
      name: '3. Hit ▶ Run & Compile',
      badge: 'Sub-Second Cloud Runner',
      title: 'Instant sandboxed execution',
      desc: 'Click the solid blue Run button. CodeLens sends code to an isolated container, compiling and executing with real-time stdout and exit codes.',
      activeTab: 'output',
      highlightArea: 'output',
    },
    {
      id: 3,
      timestamp: '0:36 - 0:48',
      name: '4. Inspect Big-O Analysis',
      badge: 'Static AST Engine',
      title: 'Understand algorithmic complexity',
      desc: 'Tree-Sitter syntax analysis automatically estimates worst-case Time & Space complexity (O(1), O(log n), O(n), O(n log n), O(n²)) and highlights loop bottlenecks.',
      activeTab: 'diagnostics',
      highlightArea: 'diagnostics',
    },
  ]

  // Timer loop for the interactive video walkthrough
  useEffect(() => {
    if (!isPlaying || videoMode !== 'interactive') return

    const interval = setInterval(() => {
      setVideoSeconds((prevSec) => {
        const nextSec = prevSec + 1
        if (nextSec >= TOTAL_DURATION) {
          return 0
        }
        return nextSec
      })
    }, 1000 / playbackSpeed)

    return () => clearInterval(interval)
  }, [isPlaying, playbackSpeed, videoMode])

  // Sync step and progress bar with seconds
  useEffect(() => {
    const calculatedProgress = (videoSeconds / TOTAL_DURATION) * 100
    setProgress(calculatedProgress)

    if (videoSeconds < 12) setCurrentStep(0)
    else if (videoSeconds < 24) setCurrentStep(1)
    else if (videoSeconds < 36) setCurrentStep(2)
    else setCurrentStep(3)
  }, [videoSeconds])

  const jumpToStep = (stepIdx) => {
    setCurrentStep(stepIdx)
    setVideoSeconds(stepIdx * 12)
    setIsPlaying(true)
  }

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60)
    const s = Math.floor(secs % 60)
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  const handleShareClick = () => {
    navigator.clipboard?.writeText?.(window.location.href)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-[#090a0f] text-zinc-100 flex flex-col font-sans selection:bg-blue-600/30 selection:text-blue-200">
      {/* 1. Top Navbar */}
      <nav className="w-full border-b border-zinc-800/80 bg-[#0c0d14]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xs text-white shadow-md group-hover:scale-105 transition-transform">
              ⚡
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight text-white group-hover:text-blue-400 transition-colors">
                CodeLens <span className="text-blue-400 font-mono text-xs font-semibold">STUDIO</span>
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800/90 text-zinc-400 border border-zinc-700/60 hidden sm:inline-block">
                v2.0
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-xs">
            <a
              href="#video-tutorial"
              className="text-zinc-400 hover:text-zinc-200 transition hidden sm:inline-block font-medium"
            >
              How It Works
            </a>
            <a
              href="#steps-guide"
              className="text-zinc-400 hover:text-zinc-200 transition hidden md:inline-block font-medium"
            >
              Quick Guide
            </a>
            <a
              href="#compilers"
              className="text-zinc-400 hover:text-zinc-200 transition hidden sm:inline-block font-medium"
            >
              Compilers
            </a>

            <button
              onClick={handleShareClick}
              className="text-zinc-400 hover:text-white px-2 py-1 rounded hover:bg-zinc-800/60 transition hidden lg:inline"
              title="Copy link"
            >
              {isCopied ? '✓ Copied' : 'Share'}
            </button>

            <button
              onClick={onLaunchStudio}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-blue-600/20 hover:scale-[1.02]"
            >
              <span>Launch Studio</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 md:pt-16 pb-8 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/30 bg-blue-950/40 text-blue-300 text-xs font-mono shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Zero Setup • Free • Cloud Sandbox • Python • C/C++ • Java</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.12]">
          An online compiler that runs your code &{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-400">
            explains Big-O complexity.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Write code in Monaco editor, pass custom STDIN input, compile in sub-second cloud containers, and analyze algorithmic efficiency in real time.
        </p>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={onLaunchStudio}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition cursor-pointer flex items-center gap-2 shadow-lg shadow-blue-600/25 hover:scale-[1.02]"
          >
            <span>Launch Compiler Studio</span>
            <span>→</span>
          </button>

          <a
            href="#video-tutorial"
            className="px-5 py-3 rounded-xl border border-zinc-700 hover:border-zinc-500 bg-zinc-800/60 hover:bg-zinc-800 text-zinc-200 font-medium text-sm transition flex items-center gap-2"
          >
            <span>Watch 45s Video Guide</span>
            <span>🎬</span>
          </a>
        </div>
      </header>

      {/* 3. Featured Video Tutorial Section */}
      <section id="video-tutorial" className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6 scroll-mt-16">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-blue-400 uppercase tracking-widest font-semibold mb-1">
              <span>✦ Video Walkthrough</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              How to Use CodeLens Compiler
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Watch this quick 45-second tutorial to master multi-language compiling, interactive input, and Big-O diagnostics.
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-2 bg-[#12141c] p-1 rounded-lg border border-zinc-800 text-xs">
            <button
              onClick={() => setVideoMode('interactive')}
              className={`px-3 py-1.5 rounded-md font-medium transition cursor-pointer flex items-center gap-1.5 ${
                videoMode === 'interactive'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span>▶ Interactive Demo</span>
            </button>
            <button
              onClick={() => setVideoMode('media')}
              className={`px-3 py-1.5 rounded-md font-medium transition cursor-pointer flex items-center gap-1.5 ${
                videoMode === 'media'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span>📹 Video Player</span>
            </button>
          </div>
        </div>

        {/* Video Container Frame */}
        <div className="rounded-2xl border border-zinc-800 bg-[#0c0d14] overflow-hidden shadow-2xl relative">
          {/* Mac-Style Window Top Bar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-[#08090f] text-xs">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <span className="text-zinc-400 font-mono text-[11px] pl-1 hidden sm:inline">
                CodeLens Studio • Quick Walkthrough Video
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono text-zinc-400">
                {videoMode === 'interactive' ? (
                  <>
                    <span className="text-blue-400 font-semibold">{formatTime(videoSeconds)}</span> /{' '}
                    <span>{formatTime(TOTAL_DURATION)}</span>
                  </>
                ) : (
                  'Custom Video Stream'
                )}
              </span>

              <button
                onClick={onLaunchStudio}
                className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-medium transition cursor-pointer flex items-center gap-1"
              >
                <span>Try It Live</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Video Body */}
          {videoMode === 'interactive' ? (
            /* Interactive Simulated Video Player */
            <div className="relative">
              {/* Main Simulated Screen */}
              <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[440px]">
                {/* Left Step Navigator (4 cols) */}
                <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-zinc-800 p-4 space-y-2 bg-[#090a0f]">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block px-1 pb-1">
                    Walkthrough Steps ({currentStep + 1}/4)
                  </span>

                  {TUTORIAL_STEPS.map((step) => {
                    const isActive = currentStep === step.id
                    return (
                      <button
                        key={step.id}
                        onClick={() => jumpToStep(step.id)}
                        className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex flex-col gap-1.5 ${
                          isActive
                            ? 'bg-blue-600/15 border-blue-500/40 text-white ring-1 ring-blue-500/30'
                            : 'border-transparent text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-zinc-100">{step.name}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/60">
                            {step.timestamp}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-snug">{step.desc}</p>
                      </button>
                    )
                  })}

                  <div className="pt-2">
                    <button
                      onClick={onLaunchStudio}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold transition cursor-pointer shadow-md flex items-center justify-center gap-2"
                    >
                      <span>Open Compiler Interface Now</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>

                {/* Right Simulated Screen (8 cols) */}
                <div className="lg:col-span-8 p-4 sm:p-6 bg-[#0b0d14] flex flex-col justify-between space-y-4">
                  {/* Step Header & Live Status */}
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-blue-400 font-semibold px-2 py-0.5 rounded bg-blue-950/50 border border-blue-800/40">
                        {TUTORIAL_STEPS[currentStep].badge}
                      </span>
                      <span className="text-xs text-zinc-300 font-medium">
                        {TUTORIAL_STEPS[currentStep].title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[11px] font-mono text-zinc-400">Live Simulation</span>
                    </div>
                  </div>

                  {/* Simulated Visual Preview depending on active step */}
                  {currentStep === 0 && (
                    /* Step 1: Code Writing */
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-zinc-400 border-b border-zinc-800/60 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 rounded bg-[#161822] text-white font-mono text-xs border border-zinc-700">
                            p.cpp ✕
                          </span>
                          <span className="font-mono text-[11px] text-zinc-500">main.py</span>
                          <span className="font-mono text-[11px] text-zinc-500">Main.java</span>
                        </div>
                        <span className="font-mono text-[11px] text-zinc-500">C++ 20 (GCC 13)</span>
                      </div>

                      <div className="rounded-xl border border-zinc-800 bg-[#08090f] p-4 font-mono text-xs text-blue-200 overflow-x-auto leading-relaxed">
                        <pre>{`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i]; // Read from STDIN
    }
    
    // Sort elements in O(n log n)
    sort(a.begin(), a.end());
    
    for (int x : a) cout << x << " ";
    cout << "\\n";
    return 0;
}`}</pre>
                      </div>

                      <div className="p-2.5 rounded-lg bg-blue-950/20 border border-blue-500/20 text-xs text-blue-300 flex items-center gap-2">
                        <span>💡</span>
                        <span>
                          <strong>Editor Tip:</strong> Monaco Editor includes full IntelliSense, bracket matching, and multi-cursor editing.
                        </span>
                      </div>
                    </div>
                  )}

                  {currentStep === 1 && (
                    /* Step 2: Input (STDIN) */
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-zinc-400 border-b border-zinc-800/60 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded bg-blue-600 text-white font-medium text-xs">
                            ❯ Input (STDIN Active)
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-emerald-400">Stream Connected</span>
                      </div>

                      <div className="rounded-xl border border-zinc-700 bg-[#08090f] p-3 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                          <span>Standard Input Stream:</span>
                          <span className="text-zinc-500">5 numbers provided</span>
                        </div>
                        <textarea
                          readOnly
                          rows={4}
                          value={`5\n42 17 89 3 25`}
                          className="w-full bg-[#050609] border border-zinc-800 rounded p-2 text-white font-mono text-xs focus:outline-none resize-none"
                        />
                      </div>

                      <div className="p-2.5 rounded-lg bg-amber-950/20 border border-amber-500/20 text-xs text-amber-300 flex items-center gap-2">
                        <span>⌨️</span>
                        <span>
                          <strong>STDIN Tip:</strong> Multi-line inputs for competitive programming or test cases are automatically piped to your process.
                        </span>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    /* Step 3: Hit Run & Execution */
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs border-b border-zinc-800/60 pb-2">
                        <div className="flex items-center gap-2">
                          <button className="px-4 py-1.5 rounded-md bg-blue-600 text-white font-bold text-xs flex items-center gap-1.5 shadow ring-2 ring-blue-400 animate-pulse">
                            <span>▶ Run</span>
                          </button>
                          <span className="text-zinc-400 text-xs">Triggered Execution</span>
                        </div>
                        <span className="font-mono text-xs text-emerald-400 font-semibold">
                          ● Exit Code 0 (0.04s)
                        </span>
                      </div>

                      <div className="rounded-xl border border-zinc-800 bg-[#050609] p-4 font-mono text-xs text-zinc-200 space-y-2">
                        <div className="text-[10px] text-zinc-500 uppercase tracking-widest border-b border-zinc-800/80 pb-1">
                          Terminal Output
                        </div>
                        <div className="text-emerald-400">[GCC 13.2.0]: Compilation successful in 0.038s</div>
                        <div className="text-white text-sm font-semibold tracking-wider">
                          3 17 25 42 89
                        </div>
                        <div className="text-zinc-500 text-[11px] pt-1 border-t border-zinc-800/60">
                          Memory: 3.2 MB • CPU time: 4ms • Sandbox OK
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
                        <span>⚡</span>
                        <span>
                          <strong>Run Tip:</strong> Code runs in memory inside sandboxed containers with zero cold start.
                        </span>
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    /* Step 4: Big-O Complexity Diagnostics */
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs border-b border-zinc-800/60 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded bg-purple-950/60 border border-purple-700/60 text-purple-300 font-bold text-xs">
                            Tree-Sitter Complexity Engine
                          </span>
                        </div>
                        <span className="font-mono text-xs text-purple-400 font-semibold">
                          Static Analysis Done
                        </span>
                      </div>

                      <div className="rounded-xl border border-zinc-800 bg-[#07080f] p-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 rounded-lg border border-zinc-800 bg-[#0a0b12]">
                            <span className="text-[10px] text-zinc-400 block font-mono">
                              TIME COMPLEXITY
                            </span>
                            <span className="text-lg font-bold text-emerald-400 font-mono">
                              O(n log n)
                            </span>
                            <span className="text-[10px] text-zinc-500 block">
                              std::sort divide & conquer
                            </span>
                          </div>
                          <div className="p-3 rounded-lg border border-zinc-800 bg-[#0a0b12]">
                            <span className="text-[10px] text-zinc-400 block font-mono">
                              SPACE COMPLEXITY
                            </span>
                            <span className="text-lg font-bold text-sky-400 font-mono">
                              O(n)
                            </span>
                            <span className="text-[10px] text-zinc-500 block">
                              vector&lt;int&gt; dynamic storage
                            </span>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-300">
                          <span className="text-purple-400 font-semibold">AST Insight:</span> Loop on Line 11 is bounded by n. Sorting algorithm operates in quasi-linear logarithmic time.
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-purple-950/20 border border-purple-500/20 text-xs text-purple-300 flex items-center gap-2">
                        <span>📊</span>
                        <span>
                          <strong>Diagnostics Tip:</strong> Understand your algorithm's real scaling cost before submitting for interview coding rounds.
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Simulated Video Controller Bar */}
                  <div className="border-t border-zinc-800/80 pt-3 space-y-2">
                    {/* Scrub Progress Bar */}
                    <div
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect()
                        const clickX = e.clientX - rect.left
                        const percentage = clickX / rect.width
                        setVideoSeconds(Math.floor(percentage * TOTAL_DURATION))
                      }}
                      className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden cursor-pointer group"
                      title="Click to scrub video"
                    >
                      <div
                        className="bg-blue-500 h-1.5 transition-all duration-300 relative group-hover:bg-blue-400"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    {/* Bottom Controls */}
                    <div className="flex items-center justify-between text-xs pt-1">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setIsPlaying(!isPlaying)}
                          className="px-3 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition cursor-pointer flex items-center gap-1 font-medium"
                        >
                          <span>{isPlaying ? '⏸ Pause' : '▶ Play'}</span>
                        </button>

                        <button
                          onClick={() => {
                            setVideoSeconds(0)
                            setIsPlaying(true)
                          }}
                          className="px-2 py-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
                          title="Restart video"
                        >
                          ↺ Replay
                        </button>

                        <span className="text-[11px] font-mono text-zinc-500 pl-1">
                          {formatTime(videoSeconds)} / {formatTime(TOTAL_DURATION)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 text-[11px] font-mono bg-zinc-900 border border-zinc-800 rounded px-1.5 py-0.5">
                          <span className="text-zinc-500">Speed:</span>
                          {[1, 1.5, 2].map((spd) => (
                            <button
                              key={spd}
                              onClick={() => setPlaybackSpeed(spd)}
                              className={`px-1 rounded cursor-pointer ${
                                playbackSpeed === spd
                                  ? 'bg-blue-600 text-white font-bold'
                                  : 'text-zinc-400 hover:text-zinc-200'
                              }`}
                            >
                              {spd}x
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={onLaunchStudio}
                          className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition cursor-pointer hidden sm:flex items-center gap-1"
                        >
                          <span>Start Coding</span>
                          <span>→</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Real Video Player Mode (MP4 / WebM / Link) */
            <div className="p-4 sm:p-6 space-y-4 bg-[#0a0b11]">
              <div className="max-w-3xl mx-auto space-y-4">
                <div className="rounded-xl border border-zinc-800 bg-black overflow-hidden aspect-video relative flex items-center justify-center shadow-lg">
                  {customVideoUrl ? (
                    <video
                      controls
                      autoPlay
                      poster="/codelens-preview.png"
                      src={customVideoUrl}
                      className="w-full h-full object-contain"
                    >
                      Your browser does not support the video tag.
                    </video>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                      <div className="w-16 h-16 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 text-2xl shadow-inner">
                        🎬
                      </div>
                      <h4 className="text-base font-bold text-white">Video Demonstration Player</h4>
                      <p className="text-xs text-zinc-400 max-w-md">
                        Drop a demo MP4 file into <code className="text-blue-300 bg-zinc-900 px-1.5 py-0.5 rounded">public/demo.mp4</code> or paste any video link below to play directly.
                      </p>
                      <button
                        onClick={() => setVideoMode('interactive')}
                        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition cursor-pointer"
                      >
                        Switch to Interactive Step-by-Step Walkthrough →
                      </button>
                    </div>
                  )}
                </div>

                {/* Video Link Input */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Enter custom video URL (.mp4 / stream)..."
                    value={customVideoUrl}
                    onChange={(e) => setCustomVideoUrl(e.target.value)}
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={() => setCustomVideoUrl('/demo.mp4')}
                    className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 transition cursor-pointer"
                  >
                    Load /demo.mp4
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Quick 3-Step Guide Section */}
      <section id="steps-guide" className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 border-t border-zinc-800/80 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="text-xs font-mono text-blue-400 uppercase tracking-widest font-semibold">
            ✦ Fast Workflow
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Code & Analyze in 3 Simple Steps
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            No installation, no container setup, zero friction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Step 1 */}
          <div className="p-6 rounded-2xl border border-zinc-800/90 bg-[#0e1017] space-y-3 relative group hover:border-zinc-700 transition">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center font-mono font-bold text-sm text-blue-400">
              01
            </div>
            <h3 className="text-base font-bold text-white">Write or Choose File</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Open Python, C, C++, or Java. Edit in Monaco with full syntax highlighting, bracket matching, shortcuts, and multi-file sidebar.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-6 rounded-2xl border border-zinc-800/90 bg-[#0e1017] space-y-3 relative group hover:border-zinc-700 transition">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center font-mono font-bold text-sm text-indigo-400">
              02
            </div>
            <h3 className="text-base font-bold text-white">Supply STDIN Input</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Toggle the Input drawer below the code editor to provide keyboard data for competitive programming test cases or interactive command arguments.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-6 rounded-2xl border border-zinc-800/90 bg-[#0e1017] space-y-3 relative group hover:border-zinc-700 transition">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/10 border border-emerald-500/30 flex items-center justify-center font-mono font-bold text-sm text-emerald-400">
              03
            </div>
            <h3 className="text-base font-bold text-white">Hit Run & Check Big-O</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Execute instantly inside our cloud compiler sandbox and get real-time Time & Space complexity metrics, loop bottlenecks, and clean stdout.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Supported Compilers Grid */}
      <section id="compilers" className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 border-t border-zinc-800/80 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <h3 className="text-lg font-bold text-white">Supported Compilers & Runtimes</h3>
          <p className="text-xs text-zinc-400">
            Isolated execution engines with zero local configuration.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-xl border border-zinc-800 bg-[#0e1017] text-center space-y-1.5 hover:border-zinc-700 transition">
            <span className="text-2xl">🐍</span>
            <h4 className="text-xs font-bold text-white">Python 3.12</h4>
            <p className="text-[10px] text-zinc-500 font-mono">AST Tree Inspector</p>
          </div>
          <div className="p-4 rounded-xl border border-zinc-800 bg-[#0e1017] text-center space-y-1.5 hover:border-zinc-700 transition">
            <span className="text-2xl">⚙️</span>
            <h4 className="text-xs font-bold text-white">C (GCC 13.2)</h4>
            <p className="text-[10px] text-zinc-500 font-mono">Tree-Sitter C Grammar</p>
          </div>
          <div className="p-4 rounded-xl border border-zinc-800 bg-[#0e1017] text-center space-y-1.5 hover:border-zinc-700 transition">
            <span className="text-2xl">⚡</span>
            <h4 className="text-xs font-bold text-white">C++ 20 (GCC 13.2)</h4>
            <p className="text-[10px] text-zinc-500 font-mono">Full STL & Recursion Trees</p>
          </div>
          <div className="p-4 rounded-xl border border-zinc-800 bg-[#0e1017] text-center space-y-1.5 hover:border-zinc-700 transition">
            <span className="text-2xl">☕</span>
            <h4 className="text-xs font-bold text-white">Java 21</h4>
            <p className="text-[10px] text-zinc-500 font-mono">OpenJDK 21 Sandbox</p>
          </div>
        </div>
      </section>

      {/* 6. Bottom Banner CTA */}
      <section className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 text-center">
        <div className="rounded-3xl border border-zinc-800 bg-gradient-to-b from-[#10121b] to-[#090a0f] p-8 md:p-12 space-y-5 shadow-2xl relative overflow-hidden">
          <div className="w-48 h-48 bg-blue-600/10 rounded-full blur-3xl absolute -top-10 -right-10 pointer-events-none" />
          <div className="w-48 h-48 bg-purple-600/10 rounded-full blur-3xl absolute -bottom-10 -left-10 pointer-events-none" />

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Ready to compile your code?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto">
            Experience sub-second compiler runs, custom STDIN streams, and real-time algorithmic analysis.
          </p>
          <div>
            <button
              onClick={onLaunchStudio}
              className="px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition cursor-pointer shadow-lg shadow-blue-600/30 hover:scale-[1.02] inline-flex items-center gap-2"
            >
              <span>Launch CodeLens Studio</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="border-t border-zinc-800/80 bg-[#07080d] py-8 text-center text-xs text-zinc-500 space-y-2 mt-auto">
        <p>
          CodeLens Studio • Built by{' '}
          <a
            href="https://www.parikshit07.tech"
            target="_blank"
            rel="noreferrer"
            className="text-zinc-300 hover:text-white font-medium underline"
          >
            Parikshit Thakur
          </a>
        </p>
        <p className="text-[11px] text-zinc-600 font-mono">
          Online Multi-Language Compiler & Algorithmic Complexity Diagnostics
        </p>
      </footer>
    </div>
  )
}
