import React, { useEffect, useMemo, useRef, useState } from 'react'

/**
 * Wraps code text into up to 2 clean lines for flowchart boxes.
 */
function wrapLabel(raw, maxLineLen = 22) {
  const clean = raw.replace(/[\{;]$/, '').trim()
  if (clean.length <= maxLineLen) return [clean]

  // Try to split near middle on a space or operator
  const mid = Math.min(maxLineLen, Math.floor(clean.length / 2) + 4)
  let splitIdx = clean.lastIndexOf(' ', mid)
  if (splitIdx < 8) splitIdx = clean.indexOf(' ', maxLineLen - 6)
  if (splitIdx === -1 || splitIdx > maxLineLen + 2) splitIdx = maxLineLen

  const line1 = clean.slice(0, splitIdx).trim()
  let line2 = clean.slice(splitIdx).trim()
  if (line2.length > maxLineLen) {
    line2 = line2.slice(0, maxLineLen - 2) + '..'
  }
  return line2 ? [line1, line2] : [line1]
}

function classifyStatement(text) {
  if (/^return\b/.test(text) || /^exit\(/.test(text)) return 'term'
  if (
    text.includes('cin >>') ||
    text.includes('scanf(') ||
    text.includes('input(') ||
    text.includes('.readLine(') ||
    text.includes('.nextInt(') ||
    text.includes('cout <<') ||
    text.includes('printf(') ||
    text.includes('print(') ||
    text.includes('System.out.print')
  ) {
    return 'io'
  }
  return 'proc'
}

/**
 * Scope-aware flowchart builder:
 * - Tracks { ... } in C/C++/Java and indentation in Python
 * - Expands `for (init; cond; step)` into: init -> cond? (Yes -> body -> step -> back to cond, No -> after loop)
 * - Expands `while (cond)` into: cond? (Yes -> body -> back to cond, No -> after loop)
 * - Expands `if (cond)` into: cond? (Yes -> body -> after if, No -> after if)
 */
function parseCodeToFlowchart(code, language) {
  if (!code || !code.trim()) {
    return {
      nodes: [
        { id: 'start', type: 'term', lines: ['Start'] },
        { id: 'empty', type: 'proc', lines: ['// Type code in editor'] },
        { id: 'end', type: 'term', lines: ['Stop'] },
      ],
      edges: [
        { from: 'start', to: 'empty' },
        { from: 'empty', to: 'end' },
      ],
    }
  }

  const rawLines = code.split('\n')
  const isPython = language === 'python'

  // Preprocess lines with brace/indent info
  const stmts = []
  let braceDepth = 0
  let inMain = false

  for (let i = 0; i < rawLines.length; i++) {
    const raw = rawLines[i]
    const trimmed = raw.trim()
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

    if (
      /^(int|void)\s+main\s*\(/.test(trimmed) ||
      /^public\s+static\s+void\s+main\s*\(/.test(trimmed)
    ) {
      inMain = true
      if (trimmed.includes('{')) braceDepth++
      continue
    }

    if (!isPython) {
      if (trimmed === '{') {
        braceDepth++
        continue
      }
      if (trimmed === '}' || trimmed === '};') {
        braceDepth = Math.max(0, braceDepth - 1)
        stmts.push({ kind: 'close', depth: braceDepth, lineNum: i + 1 })
        continue
      }
      const openCount = (trimmed.match(/\{/g) || []).length
      const closeCount = (trimmed.match(/\}/g) || []).length
      const cleanText = trimmed.replace(/^\}\s*/, '').replace(/\{$/, '').trim()
      if (trimmed.startsWith('}')) {
        braceDepth = Math.max(0, braceDepth - 1)
        stmts.push({ kind: 'close', depth: braceDepth, lineNum: i + 1 })
      }
      if (cleanText) {
        stmts.push({ kind: 'stmt', text: cleanText, depth: braceDepth, opensBlock: openCount > closeCount, lineNum: i + 1 })
      }
      braceDepth = Math.max(0, braceDepth + openCount - (trimmed.startsWith('}') ? closeCount - 1 : closeCount))
    } else {
      const indent = raw.search(/\S/)
      stmts.push({ kind: 'stmt', text: trimmed, depth: indent, opensBlock: trimmed.endsWith(':'), lineNum: i + 1 })
    }
  }

  const nodes = [{ id: 'start', type: 'term', lines: ['Start'] }]
  const edges = []
  let idCounter = 1

  // Stack of open control structures
  const scopeStack = []
  let prevNodes = [{ id: 'start', label: null }]

  const linkFromPrev = (targetId) => {
    for (const p of prevNodes) {
      edges.push({ from: p.id, to: targetId, label: p.label, kind: p.kind || 'normal' })
    }
    prevNodes = []
  }

  const closeTopScope = (nextStmt = null) => {
    const scope = scopeStack.pop()
    if (!scope) return
    if (scope.type === 'for' || scope.type === 'while') {
      // Optional increment step before looping back
      if (scope.stepText) {
        const stepId = `node_${idCounter++}`
        nodes.push({ id: stepId, type: 'proc', lines: wrapLabel(scope.stepText, 20), lineNum: scope.lineNum })
        linkFromPrev(stepId)
        edges.push({ from: stepId, to: scope.condId, kind: 'loopback', depth: scopeStack.length })
      } else {
        for (const p of prevNodes) {
          edges.push({ from: p.id, to: scope.condId, label: p.label, kind: 'loopback', depth: scopeStack.length })
        }
      }
      // Next statement continues from the "No" branch of the condition diamond
      prevNodes = [{ id: scope.condId, label: 'No', kind: 'no_bypass' }]
    } else if (scope.type === 'if') {
      const nextIsElse =
        nextStmt &&
        nextStmt.kind === 'stmt' &&
        (/^else\b/.test(nextStmt.text) || /^elif\b/.test(nextStmt.text))

      if (!scope.inElse && nextIsElse) {
        // Defer closing this `if`: save the end of the `if` branch and route `No` into `else`
        scope.inElse = true
        scope.ifEndNodes = prevNodes.map((p) => ({ ...p, kind: p.kind || 'if_merge' }))
        scope.blockDepth = nextStmt.depth
        scope.headerDepth = nextStmt.depth
        scopeStack.push(scope)
        prevNodes = [{ id: scope.condId, label: 'No', kind: 'no_bypass' }]
      } else if (scope.inElse) {
        prevNodes = [...(scope.ifEndNodes || []), ...prevNodes]
      } else {
        prevNodes = [...prevNodes, { id: scope.condId, label: 'No', kind: 'no_bypass' }]
      }
    }
  }

  for (let i = 0; i < stmts.length; i++) {
    const item = stmts[i]
    if (nodes.length >= 40) break

    if (item.kind === 'close') {
      const nextStmt = i + 1 < stmts.length ? stmts[i + 1] : null
      while (scopeStack.length > 0 && scopeStack[scopeStack.length - 1].blockDepth >= item.depth) {
        const top = scopeStack[scopeStack.length - 1]
        const isElseTransition =
          top.type === 'if' &&
          !top.inElse &&
          top.blockDepth === item.depth &&
          nextStmt &&
          nextStmt.kind === 'stmt' &&
          (/^else\b/.test(nextStmt.text) || /^elif\b/.test(nextStmt.text))
        closeTopScope(isElseTransition ? nextStmt : null)
        if (isElseTransition) break
      }
      continue
    }

    // For Python, close scopes whose indent >= current indent
    if (isPython) {
      while (scopeStack.length > 0 && item.depth <= scopeStack[scopeStack.length - 1].headerDepth) {
        const top = scopeStack[scopeStack.length - 1]
        const isElseTransition =
          top.type === 'if' &&
          !top.inElse &&
          item.depth === top.headerDepth &&
          (/^else\b/.test(item.text) || /^elif\b/.test(item.text))
        closeTopScope(isElseTransition ? item : null)
        if (isElseTransition) break
      }
    }

    const text = item.text

    // 1. C/C++/Java `for (init; cond; step)`
    const cForMatch = text.match(/^for\s*\(([^;]*);([^;]*);([^)]*)\)/)
    if (cForMatch) {
      const initStr = cForMatch[1].trim()
      const condStr = cForMatch[2].trim() || 'true'
      const stepStr = cForMatch[3].trim()

      if (initStr) {
        const initId = `node_${idCounter++}`
        nodes.push({ id: initId, type: 'proc', lines: wrapLabel(initStr, 20), lineNum: item.lineNum })
        linkFromPrev(initId)
        prevNodes = [{ id: initId, label: null }]
      }

      const condId = `node_${idCounter++}`
      nodes.push({ id: condId, type: 'dec', lines: wrapLabel(`${condStr} ?`, 18), lineNum: item.lineNum })
      linkFromPrev(condId)
      prevNodes = [{ id: condId, label: 'Yes' }]

      if (item.opensBlock) {
        scopeStack.push({
          type: 'for',
          condId,
          stepText: stepStr,
          blockDepth: item.depth,
          headerDepth: item.depth,
          lineNum: item.lineNum,
        })
      } else if (i + 1 < stmts.length && stmts[i + 1].kind === 'stmt') {
        // Single-line for body without braces
        const bodyItem = stmts[++i]
        const bodyId = `node_${idCounter++}`
        nodes.push({ id: bodyId, type: classifyStatement(bodyItem.text), lines: wrapLabel(bodyItem.text, 22), lineNum: bodyItem.lineNum })
        linkFromPrev(bodyId)
        prevNodes = [{ id: bodyId, label: null }]
        if (stepStr) {
          const stepId = `node_${idCounter++}`
          nodes.push({ id: stepId, type: 'proc', lines: wrapLabel(stepStr, 20), lineNum: item.lineNum })
          linkFromPrev(stepId)
          edges.push({ from: stepId, to: condId, kind: 'loopback', depth: scopeStack.length })
        } else {
          edges.push({ from: bodyId, to: condId, kind: 'loopback', depth: scopeStack.length })
        }
        prevNodes = [{ id: condId, label: 'No', kind: 'no_bypass' }]
      }
      continue
    }

    // 2. Python `for x in ...:` or C++ range-based `for (x : arr)` — unified Decision Diamond figure
    if (/^for\s+/.test(text)) {
      const pyRangeMatch = text.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\(([^)]+)\)\s*:?$/)
      let initStr = null
      let condStr = `${text.replace(/:$/, '').replace(/^for\s+/, '')} ?`
      let stepStr = null

      if (pyRangeMatch) {
        const varName = pyRangeMatch[1]
        const args = pyRangeMatch[2].split(',').map((s) => s.trim()).filter(Boolean)
        if (args.length === 1) {
          initStr = `${varName} = 0`
          condStr = `${varName} < ${args[0]} ?`
          stepStr = `${varName} += 1`
        } else if (args.length >= 2) {
          initStr = `${varName} = ${args[0]}`
          condStr = `${varName} < ${args[1]} ?`
          stepStr = `${varName} += ${args[2] || '1'}`
        }
      }

      if (initStr) {
        const initId = `node_${idCounter++}`
        nodes.push({ id: initId, type: 'proc', lines: wrapLabel(initStr, 20), lineNum: item.lineNum })
        linkFromPrev(initId)
        prevNodes = [{ id: initId, label: null }]
      }

      const condId = `node_${idCounter++}`
      nodes.push({ id: condId, type: 'dec', lines: wrapLabel(condStr, 18), lineNum: item.lineNum })
      linkFromPrev(condId)
      prevNodes = [{ id: condId, label: 'Yes' }]
      if (item.opensBlock) {
        scopeStack.push({
          type: 'for',
          condId,
          stepText: stepStr,
          blockDepth: item.depth,
          headerDepth: item.depth,
          lineNum: item.lineNum,
        })
      }
      continue
    }

    // 3. `while (cond)`
    const whileMatch = text.match(/^while\s*\((.+)\)/) || text.match(/^while\s+(.+):$/)
    if (whileMatch) {
      const condId = `node_${idCounter++}`
      nodes.push({ id: condId, type: 'dec', lines: wrapLabel(`${whileMatch[1].trim()} ?`, 18), lineNum: item.lineNum })
      linkFromPrev(condId)
      prevNodes = [{ id: condId, label: 'Yes' }]
      if (item.opensBlock) {
        scopeStack.push({ type: 'while', condId, stepText: null, blockDepth: item.depth, headerDepth: item.depth })
      }
      continue
    }

    // 4. `if (cond)`
    const ifMatch = text.match(/^(?:else\s+)?if\s*\((.+)\)/) || text.match(/^(?:elif|if)\s+(.+):$/)
    if (ifMatch) {
      const condId = `node_${idCounter++}`
      nodes.push({ id: condId, type: 'dec', lines: wrapLabel(`${ifMatch[1].trim()} ?`, 18), lineNum: item.lineNum })
      linkFromPrev(condId)
      prevNodes = [{ id: condId, label: 'Yes' }]
      if (item.opensBlock) {
        scopeStack.push({ type: 'if', condId, blockDepth: item.depth, headerDepth: item.depth })
      } else if (i + 1 < stmts.length && stmts[i + 1].kind === 'stmt') {
        const bodyItem = stmts[++i]
        const bodyId = `node_${idCounter++}`
        nodes.push({ id: bodyId, type: classifyStatement(bodyItem.text), lines: wrapLabel(bodyItem.text, 22), lineNum: bodyItem.lineNum })
        linkFromPrev(bodyId)
        prevNodes = [
          { id: bodyId, label: null },
          { id: condId, label: 'No', kind: 'no_bypass' },
        ]
      }
      continue
    }

    // Skip standalone `else` keyword line cleanly
    if (/^else\b/.test(text)) continue

    // 5. Regular statement (IO / Process / Return)
    const stmtType = classifyStatement(text)
    const stmtId = `node_${idCounter++}`
    nodes.push({ id: stmtId, type: stmtType, lines: wrapLabel(text, 24), lineNum: item.lineNum })
    linkFromPrev(stmtId)
    // Terminal statements (`return`, `exit`) end their branch and do not fall through
    prevNodes = stmtType === 'term' ? [] : [{ id: stmtId, label: null }]
  }

  // Close any remaining open scopes (e.g. Python EOF)
  while (scopeStack.length > 0) {
    closeTopScope()
  }

  // End terminal node if last node isn't already return/Stop
  if (nodes[nodes.length - 1].type !== 'term') {
    const endId = 'end'
    nodes.push({ id: endId, type: 'term', lines: ['Stop'] })
    linkFromPrev(endId)
  }

  return { nodes, edges }
}

export default function FlowchartPanel({ code, language, isLight, accentColor = '#e4e4e7' }) {
  const [zoom, setZoom] = useState(1)
  const containerRef = useRef(null)
  const { nodes, edges } = useMemo(() => parseCodeToFlowchart(code, language), [code, language])

  const CANVAS_WIDTH = 360
  const CENTER_X = CANVAS_WIDTH / 2
  const SPACING_Y = 26

  const layoutNodes = useMemo(() => {
    let currentY = 34
    return nodes.map((b) => {
      const twoLines = b.lines.length > 1
      let w = 154
      let h = twoLines ? 44 : 34

      if (b.type === 'term') {
        w = 104
        h = 30
      } else if (b.type === 'loop_hex') {
        w = 192
        h = twoLines ? 46 : 38
      } else if (b.type === 'dec') {
        w = 148
        h = twoLines ? 66 : 56
      } else if (b.type === 'io') {
        w = 178
        h = twoLines ? 44 : 36
      } else {
        w = 166
        h = twoLines ? 44 : 34
      }

      const node = { ...b, cx: CENTER_X, cy: currentY + h / 2, w, h }
      currentY += h + SPACING_Y
      return node
    })
  }, [nodes])

  const nodeMap = useMemo(() => {
    const map = {}
    layoutNodes.forEach((n) => {
      map[n.id] = n
    })
    return map
  }, [layoutNodes])

  const totalHeight = Math.max(420, (layoutNodes[layoutNodes.length - 1]?.cy || 360) + 54)

  // Trackpad pinch-to-zoom (ctrlKey/metaKey + wheel)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const handleWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        setZoom((z) => {
          const next = z - e.deltaY * 0.006
          return Math.min(2.2, Math.max(0.4, +next.toFixed(2)))
        })
      }
    }
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  const handleFit = () => {
    const el = containerRef.current
    if (!el) {
      setZoom(1)
      return
    }
    const availH = el.clientHeight - 24
    const availW = el.clientWidth - 24
    const fitZoom = Math.min(availH / totalHeight, availW / CANVAS_WIDTH, 1.15)
    setZoom(Math.max(0.4, +fitZoom.toFixed(2)))
  }

  const strokeColor = isLight ? '#334155' : '#94a3b8'
  const fillColor = isLight ? '#ffffff' : '#110f1a'
  const textColor = isLight ? '#0f172a' : '#f1f5f9'
  const labelColor = isLight ? '#64748b' : '#94a3b8'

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

        {/* Zoom & Fit Controls */}
        <div className={`flex items-center gap-1 text-xs ${isLight ? 'text-stone-600' : 'text-zinc-400'}`}>
          <button
            onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.1).toFixed(2)))}
            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer font-mono transition ${isLight ? 'hover:bg-stone-200/70' : 'hover:bg-white/[0.06]'}`}
            title="Zoom Out"
          >
            −
          </button>
          <span className="text-[10px] font-mono w-9 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.1).toFixed(2)))}
            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer font-mono transition ${isLight ? 'hover:bg-stone-200/70' : 'hover:bg-white/[0.06]'}`}
            title="Zoom In"
          >
            +
          </button>
          <button
            onClick={handleFit}
            className={`px-1.5 h-6 rounded text-[10px] font-mono flex items-center justify-center cursor-pointer transition ${isLight ? 'hover:bg-stone-200/70' : 'hover:bg-white/[0.06]'}`}
            title="Fit Flowchart to View"
          >
            Fit
          </button>
          <button
            onClick={() => setZoom(1)}
            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer transition ${isLight ? 'hover:bg-stone-200/70' : 'hover:bg-white/[0.06]'}`}
            title="Reset Zoom (100%)"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>
      </div>

      {/* SVG Canvas Container (Supports Trackpad Pinch-to-Zoom) */}
      <div ref={containerRef} className="flex-1 overflow-auto p-2 flex justify-center items-start">
        <div
          style={{
            width: CANVAS_WIDTH * zoom,
            height: totalHeight * zoom,
            transition: 'width 0.12s ease, height 0.12s ease',
          }}
        >
          <svg
            width={CANVAS_WIDTH}
            height={totalHeight}
            viewBox={`0 0 ${CANVAS_WIDTH} ${totalHeight}`}
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              transition: 'transform 0.12s ease',
            }}
            className="overflow-visible"
          >
            <defs>
              <marker id="fc-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={strokeColor} />
              </marker>
              <marker id="fc-arrow-accent" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={accentColor} />
              </marker>
            </defs>

            {/* Connecting Flow Edges */}
            {edges.map((edge, idx) => {
              const from = nodeMap[edge.from]
              const to = nodeMap[edge.to]
              if (!from || !to) return null

              const edgeX = (node, side) => {
                const inset = node.type === 'io' ? 6 : 0
                return side === 'right'
                  ? node.cx + node.w / 2 - inset
                  : node.cx - node.w / 2 + inset
              }

              // 1. Loop-back arrow (left side)
              if (edge.kind === 'loopback') {
                const gutterX = Math.max(14, 38 - (edge.depth || 0) * 12)
                const startX = edgeX(from, 'left')
                const endX = edgeX(to, 'left')
                return (
                  <path
                    key={`edge_${idx}`}
                    d={`M ${startX} ${from.cy} L ${gutterX} ${from.cy} L ${gutterX} ${to.cy} L ${endX} ${to.cy}`}
                    fill="none"
                    stroke={accentColor}
                    strokeWidth="1.6"
                    markerEnd="url(#fc-arrow-accent)"
                  />
                )
              }

              // 2. "No" / False bypass arrow (right side around loop/if body)
              if (edge.kind === 'no_bypass') {
                const rightX = Math.min(CANVAS_WIDTH - 22, from.cx + from.w / 2 + 44)
                const startX = edgeX(from, 'right')
                const endX = edgeX(to, 'right')
                return (
                  <g key={`edge_${idx}`}>
                    <path
                      d={`M ${startX} ${from.cy} L ${rightX} ${from.cy} L ${rightX} ${to.cy} L ${endX} ${to.cy}`}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="1.5"
                      markerEnd="url(#fc-arrow)"
                    />
                    <text
                      x={startX + 12}
                      y={from.cy - 6}
                      fontSize="9.5"
                      fontFamily="'JetBrains Mono', Consolas, monospace"
                      fill={labelColor}
                    >
                      {edge.label || 'No'}
                    </text>
                  </g>
                )
              }

              // 2b. End-of-`if` branch merging past `else` block into join node
              if (edge.kind === 'if_merge') {
                const mergeX = Math.max(54, from.cx - from.w / 2 - 26)
                const startX = edgeX(from, 'left')
                const endX = edgeX(to, 'left')
                return (
                  <path
                    key={`edge_${idx}`}
                    d={`M ${startX} ${from.cy} L ${mergeX} ${from.cy} L ${mergeX} ${to.cy} L ${endX} ${to.cy}`}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="1.5"
                    markerEnd="url(#fc-arrow)"
                  />
                )
              }

              // 3. Direct top-to-bottom edge
              const startY = from.cy + from.h / 2
              const endY = to.cy - to.h / 2
              return (
                <g key={`edge_${idx}`}>
                  <line
                    x1={from.cx}
                    y1={startY}
                    x2={to.cx}
                    y2={endY}
                    stroke={strokeColor}
                    strokeWidth="1.6"
                    markerEnd="url(#fc-arrow)"
                  />
                  {edge.label && (
                    <text
                      x={from.cx + 8}
                      y={(startY + endY) / 2 + 3}
                      fontSize="9.5"
                      fontFamily="'JetBrains Mono', Consolas, monospace"
                      fill={labelColor}
                    >
                      {edge.label}
                    </text>
                  )}
                </g>
              )
            })}

            {/* Flowchart Nodes */}
            {layoutNodes.map((node) => {
              const { cx, cy, w, h, type, lines } = node
              return (
                <g key={node.id} className="cursor-pointer group">
                  {type === 'term' && (
                    <rect
                      x={cx - w / 2}
                      y={cy - h / 2}
                      width={w}
                      height={h}
                      rx={h / 2}
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth="1.7"
                    />
                  )}

                  {type === 'loop_hex' && (
                    <polygon
                      points={`${cx - w / 2},${cy} ${cx - w / 2 + 14},${cy - h / 2} ${cx + w / 2 - 14},${cy - h / 2} ${cx + w / 2},${cy} ${cx + w / 2 - 14},${cy + h / 2} ${cx - w / 2 + 14},${cy + h / 2}`}
                      fill={fillColor}
                      stroke={accentColor}
                      strokeWidth="1.8"
                    />
                  )}

                  {type === 'dec' && (
                    <polygon
                      points={`${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}`}
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth="1.7"
                    />
                  )}

                  {type === 'io' && (
                    <polygon
                      points={`${cx - w / 2 + 12},${cy - h / 2} ${cx + w / 2},${cy - h / 2} ${cx + w / 2 - 12},${cy + h / 2} ${cx - w / 2},${cy + h / 2}`}
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth="1.7"
                    />
                  )}

                  {type === 'proc' && (
                    <rect
                      x={cx - w / 2}
                      y={cy - h / 2}
                      width={w}
                      height={h}
                      rx="5"
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth="1.7"
                    />
                  )}

                  {lines.length === 1 ? (
                    <text
                      x={cx}
                      y={cy}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={textColor}
                      fontSize="10"
                      fontFamily="'JetBrains Mono', Consolas, monospace"
                    >
                      {lines[0]}
                    </text>
                  ) : (
                    <text
                      x={cx}
                      y={cy}
                      textAnchor="middle"
                      fill={textColor}
                      fontSize="9.5"
                      fontFamily="'JetBrains Mono', Consolas, monospace"
                    >
                      <tspan x={cx} dy="-0.35em">{lines[0]}</tspan>
                      <tspan x={cx} dy="1.25em">{lines[1]}</tspan>
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        </div>
      </div>

      {/* Bottom Legend Bar */}
      <div className={`h-7 border-t px-3 flex items-center justify-between text-[10px] font-mono shrink-0 ${
        isLight ? 'bg-[#f4f4f0]/90 border-stone-200 text-stone-500' : 'bg-[#11141a]/90 border-white/[0.08] text-zinc-500'
      }`}>
        <span>○ Start/Stop • □ Step • ◇ Decision • ▱ I/O</span>
        <span>{layoutNodes.length} nodes</span>
      </div>
    </div>
  )
}
