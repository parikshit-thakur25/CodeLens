import React, { useMemo, useState } from 'react'

/**
 * Parses user code into structured flowchart blocks:
 * - Start / End: Terminal Oval
 * - For loop: Elongated Hexagon (preparation/loop) + Small Circle junction (loop exit)
 * - While / Do-While / all non-for loops: Decision Diamond
 * - If conditions: Decision Diamond
 * - Input / Output: Parallelogram
 * - Process / Assignment: Rectangle
 */
function parseCodeToFlowchart(code, language) {
  if (!code || !code.trim()) {
    return [
      { id: 'start', type: 'term', label: 'Start' },
      { id: 'empty', type: 'proc', label: '// Type code in editor' },
      { id: 'end', type: 'term', label: 'Stop' },
    ]
  }

  const rawLines = code.split('\n')
  const blocks = [{ id: 'start', type: 'term', label: 'Start' }]
  let idCounter = 1

  // Filter out comments, includes, package, using namespace, structural braces
  const cleanLines = []
  for (let i = 0; i < rawLines.length; i++) {
    const trimmed = rawLines[i].trim()
    if (!trimmed) continue
    if (
      trimmed.startsWith('//') ||
      trimmed.startsWith('#include') ||
      trimmed.startsWith('import ') ||
      trimmed.startsWith('package ') ||
      trimmed.startsWith('using namespace') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*')
    ) {
      continue
    }
    if (trimmed === '{' || trimmed === '}' || trimmed === '};') continue
    if (
      trimmed === 'int main()' ||
      trimmed === 'int main(void)' ||
      trimmed === 'int main(void) {' ||
      trimmed === 'public static void main(String[] args) {'
    ) {
      continue
    }
    cleanLines.push({ text: trimmed, lineNum: i + 1 })
  }

  // Helper to trim and prevent text from overflowing its box
  const formatLabel = (str, maxLen) => {
    let clean = str.replace(/[\{;]$/, '').trim()
    if (clean.length > maxLen) {
      return clean.slice(0, maxLen - 2) + '..'
    }
    return clean
  }

  for (let i = 0; i < cleanLines.length; i++) {
    const { text, lineNum } = cleanLines[i]
    const id = `node_${idCounter++}`

    // 1. For Loop: Elongated Hexagon + Small Circle Exit
    if (/^for\s*\(/.test(text) || /^for\s+\w+\s+in\s+/.test(text)) {
      blocks.push({
        id,
        type: 'loop_hex',
        label: formatLabel(text, 18),
        raw: text,
        lineNum,
      })

      // Small circle connector representing where the for loop completes / exits
      blocks.push({
        id: `loop_end_${id}`,
        type: 'loop_exit_circle',
        label: 'Loop Exit',
        refLoopId: id,
      })
      continue
    }

    // 2. Do-While Loop: Decision Diamond
    if (/^do\s*\{/.test(text) || /^do\b/.test(text)) {
      blocks.push({
        id,
        type: 'dec',
        label: 'do-while loop',
        raw: text,
        lineNum,
      })
      continue
    }

    // 3. While Loop & All other loops: Decision Diamond (as requested)
    if (/^while\s*\(/.test(text) || /^while\s+/.test(text) || /^\}\s*while\s*\(/.test(text)) {
      blocks.push({
        id,
        type: 'dec',
        label: formatLabel(text, 16),
        raw: text,
        lineNum,
      })
      continue
    }

    // 4. If / Elif / Else If Conditions: Decision Diamond
    if (/^if\s*\(/.test(text) || /^if\s+/.test(text) || /^elif\s+/.test(text) || /^else\s*if\s*\(/.test(text)) {
      blocks.push({
        id,
        type: 'dec',
        label: formatLabel(text, 16),
        raw: text,
        lineNum,
      })
      continue
    }

    // 5. Input Statement: Parallelogram
    if (
      text.includes('cin >>') ||
      text.includes('scanf(') ||
      text.includes('input(') ||
      text.includes('.readLine(') ||
      text.includes('.nextInt(')
    ) {
      blocks.push({
        id,
        type: 'io',
        label: formatLabel(`Input: ${text}`, 20),
        raw: text,
        lineNum,
      })
      continue
    }

    // 6. Output Statement: Parallelogram
    if (
      text.includes('cout <<') ||
      text.includes('printf(') ||
      text.includes('print(') ||
      text.includes('System.out.print')
    ) {
      blocks.push({
        id,
        type: 'io',
        label: formatLabel(`Output: ${text}`, 20),
        raw: text,
        lineNum,
      })
      continue
    }

    // 7. Return / Exit: Terminal Oval
    if (/^return\b/.test(text) || /^exit\(/.test(text)) {
      blocks.push({
        id,
        type: 'term',
        label: formatLabel(text, 14),
        lineNum,
      })
      continue
    }

    // 8. General Process / Computation: Rectangle
    blocks.push({
      id,
      type: 'proc',
      label: formatLabel(text, 22),
      lineNum,
    })
  }

  // Ensure End terminal node
  if (blocks[blocks.length - 1].type !== 'term') {
    blocks.push({ id: 'end', type: 'term', label: 'Stop' })
  }

  // Cap nodes to 18 to keep canvas clean and responsive
  if (blocks.length > 18) {
    const firstFew = blocks.slice(0, 16)
    firstFew.push({ id: 'more', type: 'proc', label: '... and more steps' })
    firstFew.push({ id: 'end', type: 'term', label: 'Stop' })
    return firstFew
  }

  return blocks
}

export default function FlowchartPanel({ code, language, isLight, accentColor = '{accentColor}' }) {
  const [zoom, setZoom] = useState(1)
  const blocks = useMemo(() => parseCodeToFlowchart(code, language), [code, language])

  // Canvas layout dimensions
  const CANVAS_WIDTH = 380
  const NODE_WIDTH = 210
  const NODE_HEIGHT = 40
  const SPACING_Y = 52
  const TOP_PADDING = 36

  // Calculate coordinates with generous dimensions so no text ever spills out
  const layoutNodes = useMemo(() => {
    let currentY = TOP_PADDING
    return blocks.map((b) => {
      let w = NODE_WIDTH
      let h = NODE_HEIGHT

      if (b.type === 'term') {
        w = 120
        h = 34
      } else if (b.type === 'loop_hex') {
        w = 230
        h = 44
      } else if (b.type === 'loop_exit_circle') {
        w = 16
        h = 16
      } else if (b.type === 'dec') {
        // Wide and tall diamond box so text stays strictly inside the angled boundaries
        w = 240
        h = 56
      } else if (b.type === 'io') {
        w = 220
        h = 40
      }

      const node = {
        ...b,
        cx: CANVAS_WIDTH / 2,
        cy: currentY + h / 2,
        w,
        h,
      }

      currentY += h + (b.type === 'loop_exit_circle' ? 36 : SPACING_Y)
      return node
    })
  }, [blocks])

  const totalHeight = Math.max(500, (layoutNodes[layoutNodes.length - 1]?.cy || 400) + 70)

  // Styling palette (matches human-crafted drafting board)
  const strokeColor = isLight ? '#1e293b' : accentColor
  const fillColor = isLight ? '#ffffff' : '#110f1a'
  const textColor = isLight ? '#0f172a' : '#f1f5f9'

  return (
    <div
      className={`h-full flex flex-col select-none overflow-hidden ${isLight ? 'bg-[#fafaf8] border-stone-200' : 'bg-[#0b0d11] border-white/[0.08]'}`}
      style={{
        backgroundImage: isLight
          ? 'radial-gradient(rgba(15, 23, 42, 0.12) 1px, transparent 1px)'
          : `radial-gradient(${accentColor}26 1px, transparent 1px)`,
        backgroundSize: '18px 18px',
      }}
    >
      {/* Top Header */}
      <div className={`h-9 border-b px-3 flex items-center justify-between text-xs shrink-0 backdrop-blur-sm ${isLight ? 'bg-[#f4f4f0]/90 border-stone-200' : 'bg-[#11141a]/90 border-white/[0.08]'}`}>
        <div className="flex items-center gap-2 font-mono text-[11px] font-semibold">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: accentColor }}>
            <rect x="3" y="3" width="7" height="5" rx="1.5" />
            <rect x="14" y="16" width="7" height="5" rx="1.5" />
            <path d="M6.5 8v4a2 2 0 0 0 2 2h7a2 2 0 0 1 2 2" />
          </svg>
          <span className={isLight ? 'text-stone-800' : 'text-zinc-200'}>Flowchart</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded font-medium border"
            style={{
              backgroundColor: `${accentColor}18`,
              borderColor: `${accentColor}40`,
              color: accentColor,
            }}
          >
            Live
          </span>
        </div>

        {/* Zoom Controls */}
        <div className={`flex items-center gap-1 text-xs ${isLight ? 'text-stone-600' : 'text-zinc-400'}`}>
          <button
            onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}
            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer font-mono transition ${isLight ? 'hover:bg-stone-200/70' : 'hover:bg-white/[0.06]'}`}
            title="Zoom Out"
          >
            −
          </button>
          <span className="text-[10px] font-mono w-8 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(1.6, z + 0.1))}
            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer font-mono transition ${isLight ? 'hover:bg-stone-200/70' : 'hover:bg-white/[0.06]'}`}
            title="Zoom In"
          >
            +
          </button>
          <button
            onClick={() => setZoom(1)}
            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ml-0.5 transition ${isLight ? 'hover:bg-stone-200/70' : 'hover:bg-white/[0.06]'}`}
            title="Reset Zoom"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div className="flex-1 overflow-auto p-2 flex justify-center items-start">
        <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top center', transition: 'transform 0.15s ease' }}>
          <svg
            width={CANVAS_WIDTH}
            height={totalHeight}
            viewBox={`0 0 ${CANVAS_WIDTH} ${totalHeight}`}
            className="overflow-visible"
          >
            <defs>
              {/* Arrow Marker with exact tip alignment (refX=10 so point touches border exactly and never pokes into box) */}
              <marker
                id="fc-arrow"
                viewBox="0 0 10 10"
                refX="10"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={strokeColor} />
              </marker>
            </defs>

            {/* Connecting Flow Lines & Arrows */}
            {layoutNodes.map((node, i) => {
              if (i === layoutNodes.length - 1) return null
              const next = layoutNodes[i + 1]

              // Calculate exact perimeter exit and entry points
              const startY = node.type === 'loop_exit_circle' ? node.cy + 8 : node.cy + node.h / 2
              const endY = next.type === 'loop_exit_circle' ? next.cy - 8 - 1 : next.cy - next.h / 2 - 1

              return (
                <g key={`edge_${i}`}>
                  <line
                    x1={node.cx}
                    y1={startY}
                    x2={next.cx}
                    y2={endY}
                    stroke={strokeColor}
                    strokeWidth="1.8"
                    markerEnd="url(#fc-arrow)"
                  />

                  {/* Branch label for decision diamond or loop */}
                  {node.type === 'dec' && (
                    <text
                      x={node.cx + 8}
                      y={(startY + endY) / 2 + 3}
                      fontSize="9"
                      fontFamily="'JetBrains Mono', Consolas, monospace"
                      fill={isLight ? '#64748b' : '#94a3b8'}
                    >
                      True
                    </text>
                  )}
                  {node.type === 'loop_hex' && (
                    <text
                      x={node.cx + 8}
                      y={(startY + endY) / 2 + 3}
                      fontSize="9"
                      fontFamily="'JetBrains Mono', Consolas, monospace"
                      fill="{accentColor}"
                    >
                      Loop body
                    </text>
                  )}
                </g>
              )
            })}

            {/* Dashed Loop-Back Arrows from Loop End Circles (○) to their For-Hexagon Left Tips */}
            {(() => {
              const hexStack = []
              const pairs = []
              layoutNodes.forEach((n) => {
                if (n.type === 'loop_hex') {
                  hexStack.push(n)
                } else if (n.type === 'loop_exit_circle' && hexStack.length > 0) {
                  const hex = hexStack.pop()
                  pairs.push({ hex, circle: n, depth: hexStack.length })
                }
              })
              return pairs.map(({ hex, circle, depth }, idx) => {
                const gutterX = Math.max(12, 34 - depth * 12)
                const hexLeftX = hex.cx - hex.w / 2
                return (
                  <path
                    key={`loopback_${idx}`}
                    d={`M ${circle.cx - 8} ${circle.cy} L ${gutterX} ${circle.cy} L ${gutterX} ${hex.cy} L ${hexLeftX} ${hex.cy}`}
                    fill="none"
                    stroke="{accentColor}"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                    markerEnd="url(#fc-arrow)"
                  />
                )
              })
            })()}

            {/* Flowchart Nodes */}
            {layoutNodes.map((node) => {
              const { cx, cy, w, h, type, label } = node

              return (
                <g key={node.id} className="cursor-pointer group">
                  {/* 1. Terminal: Oval / Rounded Pill (Start / End) */}
                  {type === 'term' && (
                    <rect
                      x={cx - w / 2}
                      y={cy - h / 2}
                      width={w}
                      height={h}
                      rx={h / 2}
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth="2"
                      className="group-hover:stroke-purple-400 transition"
                    />
                  )}

                  {/* 2. For Loop: Elongated Hexagon (Preparation shape) */}
                  {type === 'loop_hex' && (
                    <polygon
                      points={`
                        ${cx - w / 2},${cy}
                        ${cx - w / 2 + 16},${cy - h / 2}
                        ${cx + w / 2 - 16},${cy - h / 2}
                        ${cx + w / 2},${cy}
                        ${cx + w / 2 - 16},${cy + h / 2}
                        ${cx - w / 2 + 16},${cy + h / 2}
                      `}
                      fill={fillColor}
                      stroke="{accentColor}"
                      strokeWidth="2"
                      className="group-hover:stroke-purple-400 transition"
                    />
                  )}

                  {/* 3. Small Circle: Loop Exit Junction (Matching user's sketch) */}
                  {type === 'loop_exit_circle' && (
                    <g>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="8"
                        fill={fillColor}
                        stroke="{accentColor}"
                        strokeWidth="2"
                        className="group-hover:fill-purple-500/20 transition"
                      />
                      <text
                        x={cx + 14}
                        y={cy}
                        dominantBaseline="central"
                        fontSize="9.5"
                        fontFamily="'JetBrains Mono', Consolas, monospace"
                        fill={isLight ? '#64748b' : '#94a3b8'}
                      >
                        for loop ends
                      </text>
                    </g>
                  )}

                  {/* 4. Decision Diamond: While / Do-While / All non-for loops / If */}
                  {type === 'dec' && (
                    <polygon
                      points={`
                        ${cx},${cy - h / 2}
                        ${cx + w / 2},${cy}
                        ${cx},${cy + h / 2}
                        ${cx - w / 2},${cy}
                      `}
                      fill={fillColor}
                      stroke="#f59e0b"
                      strokeWidth="2"
                      className="group-hover:stroke-amber-300 transition"
                    />
                  )}

                  {/* 5. Input / Output: Parallelogram */}
                  {type === 'io' && (
                    <polygon
                      points={`
                        ${cx - w / 2 + 14},${cy - h / 2}
                        ${cx + w / 2},${cy - h / 2}
                        ${cx + w / 2 - 14},${cy + h / 2}
                        ${cx - w / 2},${cy + h / 2}
                      `}
                      fill={fillColor}
                      stroke="#10b981"
                      strokeWidth="2"
                      className="group-hover:stroke-emerald-300 transition"
                    />
                  )}

                  {/* 6. Process / Computation: Rectangle */}
                  {type === 'proc' && (
                    <rect
                      x={cx - w / 2}
                      y={cy - h / 2}
                      width={w}
                      height={h}
                      rx="6"
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth="1.8"
                      className="group-hover:stroke-purple-400 transition"
                    />
                  )}

                  {/* Text Label: Strictly centered vertically & horizontally with no overflow */}
                  {type !== 'loop_exit_circle' && (
                    <text
                      x={cx}
                      y={cy}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="10"
                      fontFamily="'JetBrains Mono', Consolas, monospace"
                      fill={textColor}
                      fontWeight={type === 'term' || type === 'loop_hex' ? '600' : '400'}
                    >
                      {label}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        </div>
      </div>

      {/* Footer Legend */}
      <div className={`p-2 border-t text-[10px] font-mono flex items-center justify-between shrink-0 ${isLight ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-[#050505] border-zinc-800 text-zinc-500'}`}>
        <div className="flex items-center gap-2">
          <span>⬡ for loop</span>
          <span>•</span>
          <span>◇ while/if</span>
          <span>•</span>
          <span>◯ loop end</span>
        </div>
        <span>{blocks.length} nodes</span>
      </div>
    </div>
  )
}
