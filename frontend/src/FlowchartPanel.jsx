import React, { useMemo, useState } from 'react'

/**
 * Parses user code into structured flowchart blocks:
 * - Start / End (Terminal Oval)
 * - For loop (Elongated Hexagon)
 * - Loop Exit (Small Circle connector below it matching user's drawing)
 * - If condition (Decision Diamond)
 * - Input / Output (Parallelogram)
 * - Process / Assignment (Rectangle)
 */
function parseCodeToFlowchart(code, language) {
  if (!code || !code.trim()) {
    return [
      { id: 'start', type: 'term', label: 'Start' },
      { id: 'empty', type: 'proc', label: '// Type code in editor' },
      { id: 'end', type: 'term', label: 'End' },
    ]
  }

  const rawLines = code.split('\n')
  const blocks = [{ id: 'start', type: 'term', label: 'Start' }]
  let idCounter = 1

  // Filter out comments, includes, package, using namespace, empty lines
  const cleanLines = []
  for (let i = 0; i < rawLines.length; i++) {
    const trimmed = rawLines[i].trim()
    if (!trimmed) continue
    if (trimmed.startsWith('//') || trimmed.startsWith('#include') || trimmed.startsWith('import ') || trimmed.startsWith('package ') || trimmed.startsWith('using namespace') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      continue
    }
    if (trimmed === '{' || trimmed === '}' || trimmed === '};') continue
    if (trimmed === 'int main()' || trimmed === 'int main(void)' || trimmed === 'int main(void) {' || trimmed === 'public static void main(String[] args) {') {
      continue
    }
    cleanLines.push({ text: trimmed, lineNum: i + 1 })
  }

  // Parse lines into logical nodes
  for (let i = 0; i < cleanLines.length; i++) {
    const { text, lineNum } = cleanLines[i]
    const id = `node_${idCounter++}`

    // 1. For Loop: Elongated Hexagon + Small Circle Exit
    if (/^for\s*\(/.test(text) || /^for\s+\w+\s+in\s+/.test(text)) {
      let loopLabel = text.replace(/\{$/, '').trim()
      if (loopLabel.length > 28) loopLabel = loopLabel.slice(0, 26) + '...'
      
      blocks.push({
        id,
        type: 'loop_hex',
        label: loopLabel,
        raw: text,
        lineNum,
      })

      // Next lines might be loop body; we'll also place the small circle connector at loop completion
      blocks.push({
        id: `loop_end_${id}`,
        type: 'loop_exit_circle',
        label: 'Loop Exit',
        refLoopId: id,
      })
      continue
    }

    // 2. While Loop: Decision Diamond
    if (/^while\s*\(/.test(text) || /^while\s+/.test(text)) {
      let whileLabel = text.replace(/\{$/, '').trim()
      if (whileLabel.length > 26) whileLabel = whileLabel.slice(0, 24) + '...'
      blocks.push({
        id,
        type: 'dec',
        label: whileLabel,
        raw: text,
        lineNum,
      })
      continue
    }

    // 3. If Statement: Decision Diamond
    if (/^if\s*\(/.test(text) || /^if\s+/.test(text) || /^elif\s+/.test(text) || /^else\s*if\s*\(/.test(text)) {
      let ifLabel = text.replace(/\{$/, '').trim()
      if (ifLabel.length > 26) ifLabel = ifLabel.slice(0, 24) + '...'
      blocks.push({
        id,
        type: 'dec',
        label: ifLabel,
        raw: text,
        lineNum,
      })
      continue
    }

    // 4. Input Statement: Parallelogram
    if (
      text.includes('cin >>') ||
      text.includes('scanf(') ||
      text.includes('input(') ||
      text.includes('.readLine(') ||
      text.includes('.nextInt(')
    ) {
      let ioLabel = text.replace(/;$/, '').trim()
      if (ioLabel.length > 24) ioLabel = ioLabel.slice(0, 22) + '...'
      blocks.push({
        id,
        type: 'io',
        label: `Input: ${ioLabel}`,
        raw: text,
        lineNum,
      })
      continue
    }

    // 5. Output Statement: Parallelogram
    if (
      text.includes('cout <<') ||
      text.includes('printf(') ||
      text.includes('print(') ||
      text.includes('System.out.print')
    ) {
      let outLabel = text.replace(/;$/, '').trim()
      if (outLabel.length > 24) outLabel = outLabel.slice(0, 22) + '...'
      blocks.push({
        id,
        type: 'io',
        label: `Output: ${outLabel}`,
        raw: text,
        lineNum,
      })
      continue
    }

    // 6. Return / Exit: Terminal Oval
    if (/^return\b/.test(text) || /^exit\(/.test(text)) {
      blocks.push({
        id,
        type: 'term',
        label: text.replace(/;$/, '').trim(),
        lineNum,
      })
      continue
    }

    // 7. General Process / Assignment: Rectangle
    let procLabel = text.replace(/;$/, '').trim()
    if (procLabel.length > 26) procLabel = procLabel.slice(0, 24) + '...'
    blocks.push({
      id,
      type: 'proc',
      label: procLabel,
      lineNum,
    })
  }

  // Add End terminal if not already ending in return/end
  if (blocks[blocks.length - 1].type !== 'term') {
    blocks.push({ id: 'end', type: 'term', label: 'End' })
  }

  // Cap nodes to 18 so canvas stays readable and performant
  if (blocks.length > 18) {
    const firstFew = blocks.slice(0, 16)
    firstFew.push({ id: 'more', type: 'proc', label: '... and more steps' })
    firstFew.push({ id: 'end', type: 'term', label: 'End' })
    return firstFew
  }

  return blocks
}

export default function FlowchartPanel({ code, language, isLight }) {
  const [zoom, setZoom] = useState(1)
  const blocks = useMemo(() => parseCodeToFlowchart(code, language), [code, language])

  // Canvas layout dimensions
  const CANVAS_WIDTH = 340
  const NODE_WIDTH = 190
  const NODE_HEIGHT = 38
  const SPACING_Y = 56
  const TOP_PADDING = 40

  // Calculate coordinates for each block
  const layoutNodes = useMemo(() => {
    let currentY = TOP_PADDING
    return blocks.map((b) => {
      const isCircle = b.type === 'loop_exit_circle'
      const h = isCircle ? 20 : b.type === 'dec' ? 44 : NODE_HEIGHT
      const node = {
        ...b,
        cx: CANVAS_WIDTH / 2,
        cy: currentY,
        w: isCircle ? 20 : b.type === 'term' ? 120 : b.type === 'loop_hex' ? 210 : NODE_WIDTH,
        h,
      }
      currentY += h + (isCircle ? 36 : SPACING_Y)
      return node
    })
  }, [blocks])

  const totalHeight = Math.max(480, (layoutNodes[layoutNodes.length - 1]?.cy || 400) + 60)

  // Styling palette
  const strokeColor = isLight ? '#0f172a' : '#38bdf8'
  const fillColor = isLight ? '#f8fafc' : '#0c1017'
  const textColor = isLight ? '#0f172a' : '#f1f5f9'
  const accentColor = '#3b82f6'

  return (
    <div className={`h-full flex flex-col border-r select-none overflow-hidden ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#000000] border-zinc-800'}`}>
      {/* Top Header */}
      <div className={`h-8 border-b px-3 flex items-center justify-between text-xs shrink-0 ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-[#080808] border-zinc-800'}`}>
        <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-blue-400">
          <span>❖</span>
          <span>Live Flowchart</span>
          <span className="text-[10px] px-1 py-0.2 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300">
            Real-Time
          </span>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <button
            onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}
            className="w-5 h-5 rounded hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
            title="Zoom Out"
          >
            -
          </button>
          <span className="text-[10px] font-mono w-7 text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(1.6, z + 0.1))}
            className="w-5 h-5 rounded hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
            title="Zoom In"
          >
            +
          </button>
          <button
            onClick={() => setZoom(1)}
            className="text-[10px] px-1 rounded hover:bg-zinc-800 cursor-pointer ml-1"
            title="Reset Zoom"
          >
            ↺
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
              <marker
                id="fc-arrow"
                viewBox="0 0 10 10"
                refX="5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={strokeColor} />
              </marker>
            </defs>

            {/* Connecting Edges between consecutive nodes */}
            {layoutNodes.map((node, i) => {
              if (i === layoutNodes.length - 1) return null
              const next = layoutNodes[i + 1]
              const startY = node.cy + node.h / 2
              const endY = next.cy - next.h / 2 - 4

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
                  {/* Branch label if current node is a decision or loop */}
                  {node.type === 'dec' && (
                    <text
                      x={node.cx + 8}
                      y={(startY + endY) / 2}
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
                      y={(startY + endY) / 2}
                      fontSize="9"
                      fontFamily="'JetBrains Mono', Consolas, monospace"
                      fill="#38bdf8"
                    >
                      Loop body
                    </text>
                  )}
                </g>
              )
            })}

            {/* Render Nodes */}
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
                      className="group-hover:stroke-blue-400 transition"
                    />
                  )}

                  {/* 2. For Loop: Elongated Hexagon (Preparation / Iteration) */}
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
                      stroke="#38bdf8"
                      strokeWidth="2"
                      className="group-hover:stroke-blue-400 transition"
                    />
                  )}

                  {/* 3. Small Circle Junction Node: Loop Exit Connector (Matching user's sketch!) */}
                  {type === 'loop_exit_circle' && (
                    <g>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="8"
                        fill={fillColor}
                        stroke="#38bdf8"
                        strokeWidth="2"
                        className="group-hover:fill-blue-500/20 transition"
                      />
                      {/* Explanatory annotation matching user's note */}
                      <text
                        x={cx + 16}
                        y={cy + 3}
                        fontSize="9"
                        fontFamily="'JetBrains Mono', Consolas, monospace"
                        fill={isLight ? '#64748b' : '#94a3b8'}
                      >
                        for loop ends (junction)
                      </text>
                    </g>
                  )}

                  {/* 4. Decision: Diamond (If / While) */}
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

                  {/* 5. Input / Output: Parallelogram (cin / cout / print / input) */}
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
                      className="group-hover:stroke-blue-400 transition"
                    />
                  )}

                  {/* Text Label (Not needed inside the small circle) */}
                  {type !== 'loop_exit_circle' && (
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      fontSize="10.5"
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

      {/* Footer Legend matching user's diagram */}
      <div className={`p-2 border-t text-[10px] font-mono flex items-center justify-between shrink-0 ${isLight ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-[#050505] border-zinc-800 text-zinc-500'}`}>
        <div className="flex items-center gap-2">
          <span>⬡ Hexagon: for loop</span>
          <span>•</span>
          <span>◯ Circle: loop end</span>
        </div>
        <span>{blocks.length} steps</span>
      </div>
    </div>
  )
}
