// Auto-generated from CodeLens git history
export const CODELENS_RELEASES = [
  {
    "version": "v2.49",
    "date": "2026-12-21",
    "commit": "e6c8830",
    "title": "Fast Codapi Java fallback, non-blocking cloud runner, and accurate failure exit codes",
    "added": "Added Codapi cloud Java fallback (~2-4s) when host JDK is absent, replacing 20s Wandbox timeouts.",
    "fixed": "Wrapped cloud fallbacks in asyncio.to_thread and fixed fallback exit code reporting (exit 1 on failure).",
    "removed": null
  },
  {
    "version": "v2.48",
    "date": "2026-12-21",
    "commit": "14ef7ac",
    "title": "Low-memory Java JVM flags (-Xms16m -Xmx96m) & stale WebSocket auto-recovery",
    "added": "Automatic WebSocket reconnect + HTTP fallback when a standby socket closes before output arrives.",
    "fixed": "Capped javac/java heap (-Xms16m -Xmx96m -XX:TieredStopAtLevel=1) to prevent 512MB container thrashing.",
    "removed": null
  },
  {
    "version": "v2.47",
    "date": "2026-12-21",
    "commit": "be32342",
    "title": "In-browser Pyodide WebAssembly Python runner & 4-language compile caching",
    "added": "Added pyodide-worker.js for ~15ms local Python execution in browser, plus C/C++/Java compile caches and pre-connected standby WebSockets.",
    "fixed": "Eliminated ~1.5s WebSocket handshake delay on Run via standby ping/pong socket reuse.",
    "removed": null
  },
  {
    "version": "v2.46",
    "date": "2026-12-21",
    "commit": "33934b9",
    "title": "Trackpad pinch-to-zoom across Flowchart panel & magnifying glass zoom buttons",
    "added": "Added full-panel trackpad pinch-to-zoom (Chrome wheel+ctrlKey & Safari gestures) and 2 small magnifying glass (- / +) buttons.",
    "fixed": "Zoom gestures now work anywhere over the Flowchart panel without zooming the browser page.",
    "removed": "Removed Fit and Reset zoom buttons from the Flowchart header."
  },
  {
    "version": "v2.45",
    "date": "2026-12-21",
    "commit": "c0f4e9c",
    "title": "Rename changelog header to What's New without fixed timeframe",
    "added": null,
    "fixed": "Rename changelog header to What's New without fixed timeframe",
    "removed": null
  },
  {
    "version": "v2.44",
    "date": "2026-12-21",
    "commit": "8b9bcbc",
    "title": "Make CodeLens Changelog timeline smartly expandable with Added/Fixed/Removed filters",
    "added": "Make CodeLens Changelog timeline smartly expandable with Added/Fixed/Removed filters",
    "fixed": "Make CodeLens Changelog timeline smartly expandable with Added/Fixed/Removed filters",
    "removed": "Make CodeLens Changelog timeline smartly expandable with Added/Fixed/Removed filters"
  },
  {
    "version": "v2.43",
    "date": "2026-12-21",
    "commit": "e799289",
    "title": "Detail sequenced CodeLens-only history with Added/Fixed/Removed badges and dates",
    "added": null,
    "fixed": "Detail sequenced CodeLens-only history with Added/Fixed/Removed badges and dates",
    "removed": "Detail sequenced CodeLens-only history with Added/Fixed/Removed badges and dates"
  },
  {
    "version": "v2.42",
    "date": "2026-12-21",
    "commit": "cf24f8e",
    "title": "Add 2-month Release & Changelog timeline (Oct - Dec 2026)",
    "added": "Add 2-month Release & Changelog timeline (Oct - Dec 2026)",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v2.41",
    "date": "2026-12-21",
    "commit": "5041b1c",
    "title": "Elaborate features as connected Start-to-Stop flow blocks",
    "added": "Elaborate features as connected Start-to-Stop flow blocks",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v2.40",
    "date": "2026-12-21",
    "commit": "a22d700",
    "title": "Add Connect with GitHub icon in Activity Bar to import public repo files",
    "added": "Add Connect with GitHub icon in Activity Bar to import public repo files",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v2.39",
    "date": "2026-12-21",
    "commit": "83b9ab7",
    "title": "Remove duplicate New File + button",
    "added": null,
    "fixed": null,
    "removed": "Remove duplicate New File + button"
  },
  {
    "version": "v2.38",
    "date": "2026-12-21",
    "commit": "1dbf1df",
    "title": "Async non-blocking compile with 15s timeout, safe stdio injection, accurate exit codes, and CRLF normalization",
    "added": null,
    "fixed": "Async non-blocking compile with 15s timeout, safe stdio injection, accurate exit codes, and CRLF normalization",
    "removed": null
  },
  {
    "version": "v2.37",
    "date": "2026-12-21",
    "commit": "da009cf",
    "title": "Remove Share/Capture/Focus & Diagnostics tab, show Complexity inside Terminal after run",
    "added": "Remove Share/Capture/Focus & Diagnostics tab, show Complexity inside Terminal after run",
    "fixed": null,
    "removed": "Remove Share/Capture/Focus & Diagnostics tab, show Complexity inside Terminal after run"
  },
  {
    "version": "v2.36",
    "date": "2026-12-21",
    "commit": "6acdf5e",
    "title": "Remove redundant filename strip and show input bar only when awaiting stdin",
    "added": null,
    "fixed": null,
    "removed": "Remove redundant filename strip and show input bar only when awaiting stdin"
  },
  {
    "version": "v2.35",
    "date": "2026-12-21",
    "commit": "535d87d",
    "title": "Always include Stop terminal node at the end of every flowchart",
    "added": null,
    "fixed": "Always include Stop terminal node at the end of every flowchart",
    "removed": null
  },
  {
    "version": "v2.34",
    "date": "2026-12-21",
    "commit": "0e08f96",
    "title": "Anchor folder menu left-2 z-50 so it opens rightward without clipping",
    "added": null,
    "fixed": "Anchor folder menu left-2 z-50 so it opens rightward without clipping",
    "removed": null
  },
  {
    "version": "v2.33",
    "date": "2026-12-21",
    "commit": "45b5cf2",
    "title": "Close tab from upper tab bar independently of sidebar files",
    "added": "Close tab from upper tab bar independently of sidebar files",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v2.32",
    "date": "2026-12-21",
    "commit": "ad5d0aa",
    "title": "Add folder menu with Create Folder and Open from Finder / File Manager",
    "added": "Add folder menu with Create Folder and Open from Finder / File Manager",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v2.31",
    "date": "2026-12-21",
    "commit": "f44b407",
    "title": "Matte #000000 white-dot UI, resizable sidebar + folders, 12 shortcuts, clean header, and status theme indicator",
    "added": "Matte #000000 white-dot UI, resizable sidebar + folders, 12 shortcuts, clean header, and status theme indicator",
    "fixed": null,
    "removed": "Matte #000000 white-dot UI, resizable sidebar + folders, 12 shortcuts, clean header, and status theme indicator"
  },
  {
    "version": "v2.30",
    "date": "2026-12-21",
    "commit": "2bb3de1",
    "title": "Fix dark Monaco beforeMount theme, add cursor-drag terminal resize, Copy output, and clean sidebar/controls",
    "added": "Fix dark Monaco beforeMount theme, add cursor-drag terminal resize, Copy output, and clean sidebar/controls",
    "fixed": "Fix dark Monaco beforeMount theme, add cursor-drag terminal resize, Copy output, and clean sidebar/controls",
    "removed": "Fix dark Monaco beforeMount theme, add cursor-drag terminal resize, Copy output, and clean sidebar/controls"
  },
  {
    "version": "v2.29",
    "date": "2026-12-21",
    "commit": "2f8e90d",
    "title": "Add Toggle Line/Block Comment shortcuts + button and ignore all single/multi-line comments in Flowchart",
    "added": "Add Toggle Line/Block Comment shortcuts + button and ignore all single/multi-line comments in Flowchart",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v2.28",
    "date": "2026-12-21",
    "commit": "2a2c25e",
    "title": "Auto-detect C/C++/Python/Java, add language switcher & Command Palette languages, and make Capture download SVG",
    "added": "Auto-detect C/C++/Python/Java, add language switcher & Command Palette languages, and make Capture download SVG",
    "fixed": "Auto-detect C/C++/Python/Java, add language switcher & Command Palette languages, and make Capture download SVG",
    "removed": null
  },
  {
    "version": "v2.27",
    "date": "2026-12-20",
    "commit": "4820c14",
    "title": "Use Hexagon for all for-loops and Diamond for while/do-while",
    "added": "Use Hexagon for all for-loops and Diamond for while/do-while",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v2.26",
    "date": "2026-12-20",
    "commit": "08a69d1",
    "title": "Unify all languages to Decision Diamond for-loop figure",
    "added": "Unify all languages to Decision Diamond for-loop figure",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v2.25",
    "date": "2026-12-20",
    "commit": "20d07fb",
    "title": "Snap side arrows flush to slanted I/O parallelograms",
    "added": null,
    "fixed": "Snap side arrows flush to slanted I/O parallelograms",
    "removed": null
  },
  {
    "version": "v2.24",
    "date": "2026-12-20",
    "commit": "c72cc7c",
    "title": "Support 40-node graphs and non-overlapping if_merge / loopback gutters",
    "added": null,
    "fixed": "Support 40-node graphs and non-overlapping if_merge / loopback gutters",
    "removed": null
  },
  {
    "version": "v2.23",
    "date": "2026-12-20",
    "commit": "b237840",
    "title": "Proper if/else two-branch routing and terminal return termination",
    "added": null,
    "fixed": "Proper if/else two-branch routing and terminal return termination",
    "removed": null
  },
  {
    "version": "v2.22",
    "date": "2026-12-20",
    "commit": "fbbe2cd",
    "title": "Remove decorative purple leftovers across LandingPage, Studio, and FlowchartPanel for clean AMOLED monochrome",
    "added": null,
    "fixed": null,
    "removed": "Remove decorative purple leftovers across LandingPage, Studio, and FlowchartPanel for clean AMOLED monochrome"
  },
  {
    "version": "v2.21",
    "date": "2026-12-20",
    "commit": "71fe1be",
    "title": "Defer interactive input box until compile completes or first prompt prints",
    "added": null,
    "fixed": "Defer interactive input box until compile completes or first prompt prints",
    "removed": null
  },
  {
    "version": "v1.19",
    "date": "2026-12-20",
    "commit": "bb2084d",
    "title": "Clean AMOLED monochrome CL mark and favicon",
    "added": null,
    "fixed": null,
    "removed": "Clean AMOLED monochrome CL mark and favicon"
  },
  {
    "version": "v1.18",
    "date": "2026-12-20",
    "commit": "599cdf1",
    "title": "AMOLED #000000 dot-matrix background with monochrome silver/white UI accents",
    "added": "AMOLED #000000 dot-matrix background with monochrome silver/white UI accents",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v1.17",
    "date": "2026-12-20",
    "commit": "fea67f5",
    "title": "Prevent DB write failure from breaking /analyze 500 and display errors/bottlenecks in Diagnostics",
    "added": null,
    "fixed": "Prevent DB write failure from breaking /analyze 500 and display errors/bottlenecks in Diagnostics",
    "removed": null
  },
  {
    "version": "v1.16",
    "date": "2026-12-20",
    "commit": "288f13e",
    "title": "Redirect About button to landing page",
    "added": "Redirect About button to landing page",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v1.15",
    "date": "2026-12-20",
    "commit": "ca89cf3",
    "title": "Prevent stale WebSocket onclose from cancelling active runs",
    "added": null,
    "fixed": "Prevent stale WebSocket onclose from cancelling active runs",
    "removed": null
  },
  {
    "version": "v1.14",
    "date": "2026-12-20",
    "commit": "def356d",
    "title": "Run/Stop, Input/Arguments drawers, Waiting for input + End input (Ctrl+D), Clear, and execution status",
    "added": "Run/Stop, Input/Arguments drawers, Waiting for input + End input (Ctrl+D), Clear, and execution status",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v1.13",
    "date": "2026-12-20",
    "commit": "ec923ab",
    "title": "-O0 fast C/C++ compile, 10ms PTY streaming, keep-warm ping, and input auto-focus",
    "added": "-O0 fast C/C++ compile, 10ms PTY streaming, keep-warm ping, and input auto-focus",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v1.12",
    "date": "2026-12-20",
    "commit": "9657e52",
    "title": "Non-blocking DB startup, 5s pg connect_timeout, and clearer terminal cold-start/fallback handling",
    "added": null,
    "fixed": "Non-blocking DB startup, 5s pg connect_timeout, and clearer terminal cold-start/fallback handling",
    "removed": null
  },
  {
    "version": "v1.11",
    "date": "2026-12-20",
    "commit": "6958cea",
    "title": "Scope-aware loop/branch flowchart, trackpad pinch-zoom, Fit button, and terminal auto-scroll",
    "added": "Scope-aware loop/branch flowchart, trackpad pinch-zoom, Fit button, and terminal auto-scroll",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v1.10",
    "date": "2026-12-20",
    "commit": "9b1f154",
    "title": "Pre-warm backend, fix Monaco shortcuts, unbuffer C/C++ stdout, and improve terminal status",
    "added": null,
    "fixed": "Pre-warm backend, fix Monaco shortcuts, unbuffer C/C++ stdout, and improve terminal status",
    "removed": null
  },
  {
    "version": "v1.9",
    "date": "2026-12-20",
    "commit": "e503881",
    "title": "Use clean dual left loop-back arrows and right done exit",
    "added": null,
    "fixed": "Use clean dual left loop-back arrows and right done exit",
    "removed": "Use clean dual left loop-back arrows and right done exit"
  },
  {
    "version": "v1.8",
    "date": "2026-12-20",
    "commit": "dd26f77",
    "title": "Remove Input/Arguments clutter and print clean output with interactive input only when demanded",
    "added": null,
    "fixed": "Remove Input/Arguments clutter and print clean output with interactive input only when demanded",
    "removed": "Remove Input/Arguments clutter and print clean output with interactive input only when demanded"
  },
  {
    "version": "v1.7",
    "date": "2026-12-20",
    "commit": "4921b8c",
    "title": "Remove redundant top nav anchor links for cleaner header",
    "added": null,
    "fixed": null,
    "removed": "Remove redundant top nav anchor links for cleaner header"
  },
  {
    "version": "v1.6",
    "date": "2026-12-20",
    "commit": "7b82454",
    "title": "Apply seamless borderless purple mesh design to Light (white) mode",
    "added": "Apply seamless borderless purple mesh design to Light (white) mode",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v1.5",
    "date": "2026-12-20",
    "commit": "787adbd",
    "title": "Remove Ready/Theme footer text and add functional color theme switcher in Cmd+P",
    "added": "Remove Ready/Theme footer text and add functional color theme switcher in Cmd+P",
    "fixed": null,
    "removed": "Remove Ready/Theme footer text and add functional color theme switcher in Cmd+P"
  },
  {
    "version": "v1.4",
    "date": "2026-12-20",
    "commit": "efef9e0",
    "title": "Remove footer and violet background glow, keep pure black with matte purple mesh",
    "added": null,
    "fixed": "Remove footer and violet background glow, keep pure black with matte purple mesh",
    "removed": "Remove footer and violet background glow, keep pure black with matte purple mesh"
  },
  {
    "version": "v1.3",
    "date": "2026-12-20",
    "commit": "08896c1",
    "title": "Update CodeLens logo to geometric CL monogram",
    "added": "Update CodeLens logo to geometric CL monogram",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v1.2",
    "date": "2026-10-29",
    "commit": "8faab48",
    "title": "Add health, about, and echo routes",
    "added": "Add health, about, and echo routes",
    "fixed": null,
    "removed": null
  },
  {
    "version": "v1.1",
    "date": "2026-10-28",
    "commit": "90b9e13",
    "title": "Add .gitignore, remove pycache from tracking",
    "added": "Add .gitignore, remove pycache from tracking",
    "fixed": null,
    "removed": "Add .gitignore, remove pycache from tracking"
  },
  {
    "version": "v1.0",
    "date": "2026-10-28",
    "commit": "2128656",
    "title": "Add basic FastAPI hello world endpoint",
    "added": "Add basic FastAPI hello world endpoint",
    "fixed": null,
    "removed": null
  }
]
