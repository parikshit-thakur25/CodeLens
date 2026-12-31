import React from 'react'

function StudioLogo({ size = 24, className = '' }) {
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

export default function StudioComingSoon({ isLight, onToggleTheme, onBackHome }) {
  const isDark = !isLight

  return (
    <div
      className={`cl-landing relative min-h-screen flex flex-col transition-[background-color] duration-500 ${
        isDark ? 'bg-[#0B0B0E] text-[#F4F4F5]' : 'bg-[#fdfbd8] text-zinc-900'
      }`}
    >
      {/* Matching Dot-Matrix Canvas */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
        aria-hidden="true"
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(#1C1C22 1.2px, transparent 1.2px)'
            : 'radial-gradient(rgba(24, 24, 27, 0.12) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      {/* Top Bar: Logo on Left, Go Back + Theme Toggle on Right End */}
      <header
        className={`relative z-20 border-b backdrop-blur-md transition-[background-color,border-color] duration-500 ${
          isDark ? 'bg-[#0B0B0E]/90 border-[#222228]' : 'bg-[#fdfbd8]/90 border-[#d0ca9f]'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <StudioLogo
              size={24}
              className={`transition-transform duration-200 group-hover:-translate-y-0.5 ${
                isDark ? 'text-[#F4F4F5]' : 'text-zinc-900'
              }`}
            />
            <span className="font-bold text-base tracking-tight">CodeLens</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackHome}
              className={`px-3.5 py-1.5 rounded-lg text-xs cl-mono font-semibold cursor-pointer transition border ${
                isDark
                  ? 'bg-[#141418] hover:bg-[#1e1e24] text-[#F4F4F5] border-[#222228]'
                  : 'bg-[#fffef0] hover:bg-[#f4f0be] text-zinc-900 border-[#c9c396]'
              }`}
            >
              ← Go Back
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to cream light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to cream light mode' : 'Switch to dark mode'}
              className={`relative w-9 h-9 rounded-lg border cursor-pointer flex items-center justify-center overflow-hidden transition-colors duration-300 ${
                isDark
                  ? 'border-[#222228] bg-[#141418] hover:bg-[#1e1e24] text-[#F4F4F5]'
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
                  <path
                    d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span
                className={`absolute transition-all duration-300 ${
                  isDark ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
                }`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path
                    d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Center: Minimal Monospace Comment Only */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-5">
        <p className={`cl-mono text-sm sm:text-base tracking-wide ${isDark ? 'text-[#71717A]' : 'text-zinc-600'}`}>
          // studio in progress — no live preview yet
        </p>
      </main>
    </div>
  )
}
