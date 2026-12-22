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

function estimateLoopIterations(cleanFor) {
  // 1. C/C++/Java `for (init; cond; step)`
  const cMatch = cleanFor.match(/^for\s*\(([^;]*);([^;]*);([^)]*)\)/)
  if (cMatch) {
    const initMatch = cMatch[1].match(/=\s*(-?\d+)\s*$/)
    const condMatch = cMatch[2].match(/(<=|>=|<|>)\s*(-?\d+|[A-Za-z_]\w*)\s*$/)
    const stepStr = cMatch[3].trim()
    if (initMatch && condMatch) {
      const start = Number(initMatch[1])
      const op = condMatch[1]
      const endToken = condMatch[2]
      if (/^-?\d+$/.test(endToken)) {
        const end = Number(endToken)
        let step = 1
        const stepPlusEq = stepStr.match(/\+=\s*(\d+)/)
        const stepMinusEq = stepStr.match(/-=\s*(\d+)/)
        if (stepPlusEq) step = Math.max(1, Number(stepPlusEq[1]))
        else if (stepMinusEq) step = Math.max(1, Number(stepMinusEq[1]))

        if (op === '<' && end >= start) return `×${Math.ceil((end - start) / step)}`
        if (op === '<=' && end >= start) return `×${Math.floor((end - start) / step) + 1}`
        if (op === '>' && start >= end) return `×${Math.ceil((start - end) / step)}`
        if (op === '>=' && start >= end) return `×${Math.floor((start - end) / step) + 1}`
      } else if (/^[A-Za-z_]\w*$/.test(endToken)) {
        return `×${endToken}`
      }
    }
    return null
  }

  // 2. Python `for x in range(...)`
  const pyRange = cleanFor.match(/^for\s+[A-Za-z_]\w*\s+in\s+range\(([^)]+)\)/)
  if (pyRange) {
    const args = pyRange[1].split(',').map((s) => s.trim()).filter(Boolean)
    if (args.length === 1) {
      return /^-?\d+$/.test(args[0]) ? `×${Math.max(0, Number(args[0]))}` : `×${args[0]}`
    }
    if (args.length >= 2) {
      const [a, b, c = '1'] = args
      if (/^-?\d+$/.test(a) && /^-?\d+$/.test(b) && /^-?\d+$/.test(c) && Number(c) !== 0) {
        const diff = Number(b) - Number(a)
        const count = Math.max(0, Math.ceil(diff / Number(c)))
        return `×${count}`
      }
      return `×${b}`
    }
  }

  // 3. Python list literal `for x in [a, b, c]`
  const pyList = cleanFor.match(/^for\s+[A-Za-z_]\w*\s+in\s+\[([^\]]*)\]/)
  if (pyList) {
    const items = pyList[1].split(',').map((s) => s.trim()).filter(Boolean)
    if (items.length > 0) return `×${items.length}`
  }

  return null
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

  // Preprocess lines with brace/indent info (ignoring single-line & multi-line comments)
  const stmts = []
  let braceDepth = 0
  let inMain = false
  let inBlockComment = false

  for (let i = 0; i < rawLines.length; i++) {
    let raw = rawLines[i]
    if (!isPython) {
      if (inBlockComment) {
        const endIdx = raw.indexOf('*/')
        if (endIdx === -1) continue
        raw = raw.slice(endIdx + 2)
        inBlockComment = false
      }
      // Strip inline /* ... */ and detect unclosed /*
      raw = raw.replace(/\/\*[\s\S]*?\*\//g, '')
      const startIdx = raw.indexOf('/*')
      if (startIdx !== -1) {
        raw = raw.slice(0, startIdx)
        inBlockComment = true
      }
      // Strip trailing // comment outside quotes
      raw = raw.replace(/\/\/(?=(?:[^"']*["'][^"']*["'])*[^"']*$).*$/, '')
    } else {
      // Strip trailing # comment outside quotes
      raw = raw.replace(/#(?=(?:[^"']*["'][^"']*["'])*[^"']*$).*$/, '')
    }

    const trimmed = raw.trim()
    if (!trimmed) continue
    if (
      trimmed.startsWith('//') ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('import ') ||
      trimmed.startsWith('package ') ||
      trimmed.startsWith('using namespace')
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
    for (const s of scopeStack) {
      if (s.type === 'dowhile' && !s.startNodeId) {
        s.startNodeId = targetId
      }
    }
    for (const p of prevNodes) {
      edges.push({ from: p.id, to: targetId, label: p.label, kind: p.kind || 'normal' })
    }
    prevNodes = []
  }

  const closeTopScope = (nextStmt = null) => {
    const scope = scopeStack.pop()
    if (!scope) return
    if (scope.type === 'dowhile') {
      const condText =
        nextStmt && nextStmt.kind === 'stmt'
          ? (nextStmt.text.match(/^while\s*\((.+)\)/)?.[1] || 'cond')
          : 'cond'
      const condId = `node_${idCounter++}`
      nodes.push({ id: condId, type: 'dec', lines: wrapLabel(`${condText.trim()} ?`, 18), lineNum: nextStmt?.lineNum || scope.lineNum })
      linkFromPrev(condId)
      if (scope.startNodeId) {
        edges.push({ from: condId, to: scope.startNodeId, label: 'Yes', kind: 'loopback', depth: scopeStack.length })
      }
      prevNodes = [{ id: condId, label: 'No' }]
    } else if (scope.type === 'for' || scope.type === 'while') {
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
        if (
          top.type === 'dowhile' &&
          top.blockDepth === item.depth &&
          nextStmt &&
          nextStmt.kind === 'stmt' &&
          /^while\s*\(/.test(nextStmt.text)
        ) {
          closeTopScope(nextStmt)
          i++ // consume the trailing `while (cond);` of do-while
          break
        }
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

    // 1. ALL `for` loops (C/C++/Java/Python) -> Preparation Hexagon (`loop_hex`)
    if (/^for\s*(\(|\s)/.test(text)) {
      const condId = `node_${idCounter++}`
      const cleanFor = text.replace(/:$/, '').trim()
      const hitBadge = estimateLoopIterations(cleanFor)
      nodes.push({ id: condId, type: 'loop_hex', lines: wrapLabel(cleanFor, 22), hitBadge, lineNum: item.lineNum })
      linkFromPrev(condId)
      prevNodes = [{ id: condId, label: 'next' }]
      if (item.opensBlock) {
        scopeStack.push({
          type: 'for',
          condId,
          stepText: null,
          blockDepth: item.depth,
          headerDepth: item.depth,
          lineNum: item.lineNum,
        })
      } else if (i + 1 < stmts.length && stmts[i + 1].kind === 'stmt') {
        const bodyItem = stmts[++i]
        const bodyId = `node_${idCounter++}`
        nodes.push({ id: bodyId, type: classifyStatement(bodyItem.text), lines: wrapLabel(bodyItem.text, 22), lineNum: bodyItem.lineNum })
        linkFromPrev(bodyId)
        edges.push({ from: bodyId, to: condId, kind: 'loopback', depth: scopeStack.length })
        prevNodes = [{ id: condId, label: 'No', kind: 'no_bypass' }]
      }
      continue
    }

    // 2. `do { ... } while (cond);` -> body runs first, trailing `while (cond)` uses Diamond (`dec`)
    if (/^do\b/.test(text) && item.opensBlock) {
      scopeStack.push({
        type: 'dowhile',
        startNodeId: null,
        blockDepth: item.depth,
        headerDepth: item.depth,
        lineNum: item.lineNum,
      })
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

  // Every flowchart must always end with a Stop terminal node
  const endId = 'end'
  const lastNodeBeforeEnd = nodes[nodes.length - 1]
  nodes.push({ id: endId, type: 'term', lines: ['Stop'] })
  linkFromPrev(endId)
  if (lastNodeBeforeEnd && lastNodeBeforeEnd.id !== 'start' && lastNodeBeforeEnd.type === 'term') {
    edges.push({ from: lastNodeBeforeEnd.id, to: endId, label: null, kind: 'normal' })
  }

  return { nodes, edges }
}

export default function FlowchartPanel({ code, language, isLight, accentColor = '#e4e4e7' }) {
  const [zoom, setZoom] = useState(1)
  const zoomRef = useRef(1)
  zoomRef.current = zoom
  const panelRef = useRef(null)
  const containerRef = useRef(null)
  const { nodes, edges } = useMemo(() => parseCodeToFlowchart(code, language), [code, language])

  const CANVAS_WIDTH = 360
  const CENTER_X = CANVAS_WIDTH / 2
  const SPACING_Y = 34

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

  // Trackpad pinch-to-zoom across the entire Flowchart panel (Chrome wheel+ctrlKey & Safari gesture events)
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    let gestureStartZoom = 1

    const handleWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        e.stopPropagation()
        setZoom((z) => {
          const next = z - e.deltaY * 0.008
          return Math.min(2.4, Math.max(0.35, +next.toFixed(2)))
        })
      }
    }

    const handleGestureStart = (e) => {
      e.preventDefault()
      gestureStartZoom = zoomRef.current
    }

    const handleGestureChange = (e) => {
      e.preventDefault()
      const next = gestureStartZoom * (e.scale || 1)
      setZoom(Math.min(2.4, Math.max(0.35, +next.toFixed(2))))
    }

    panel.addEventListener('wheel', handleWheel, { passive: false })
    panel.addEventListener('gesturestart', handleGestureStart, { passive: false })
    panel.addEventListener('gesturechange', handleGestureChange, { passive: false })
    return () => {
      panel.removeEventListener('wheel', handleWheel)
      panel.removeEventListener('gesturestart', handleGestureStart)
      panel.removeEventListener('gesturechange', handleGestureChange)
    }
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
      ref={panelRef}
      className={`h-full flex flex-col select-none overflow-hidden ${isLight ? 'bg-[#fafaf8] border-stone-200' : 'bg-[#000000] border-white/[0.08]'}`}
      style={{
        backgroundImage: isLight
          ? 'radial-gradient(rgba(15, 23, 42, 0.12) 1px, transparent 1px)'
          : 'radial-gradient(rgba(255, 255, 255, 0.11) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
    >
      {/* Top Header */}
      <div className={`h-9 border-b px-3 flex items-center justify-between text-xs shrink-0 backdrop-blur-sm ${isLight ? 'bg-[#f4f4f0]/90 border-stone-200' : 'bg-[#070709]/90 border-white/[0.08]'}`}>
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

        {/* 2 Small Magnifying Glass Zoom Controls (- / +) */}
        <div className={`flex items-center gap-1 text-xs ${isLight ? 'text-stone-600' : 'text-zinc-400'}`}>
          <button
            onClick={() => setZoom((z) => Math.max(0.35, +(z - 0.1).toFixed(2)))}
            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer transition ${isLight ? 'hover:bg-stone-200/70 hover:text-stone-900' : 'hover:bg-white/[0.06] hover:text-white'}`}
            title="Zoom Out"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
          </button>
          <span className="text-[10px] font-mono w-9 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.1).toFixed(2)))}
            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer transition ${isLight ? 'hover:bg-stone-200/70 hover:text-stone-900' : 'hover:bg-white/[0.06] hover:text-white'}`}
            title="Zoom In"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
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
              <marker id="fc-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={strokeColor} />
              </marker>
              <marker id="fc-arrow-accent" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={accentColor} />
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

              const roundedOrthoPath = (pts, radius = 8) => {
                if (pts.length < 2) return ''
                let d = `M ${pts[0].x} ${pts[0].y}`
                for (let i = 1; i < pts.length - 1; i++) {
                  const p0 = pts[i - 1]
                  const p1 = pts[i]
                  const p2 = pts[i + 1]
                  const dx1 = p1.x - p0.x
                  const dy1 = p1.y - p0.y
                  const dx2 = p2.x - p1.x
                  const dy2 = p2.y - p1.y
                  const len1 = Math.hypot(dx1, dy1)
                  const len2 = Math.hypot(dx2, dy2)
                  if (len1 === 0 || len2 === 0) {
                    d += ` L ${p1.x} ${p1.y}`
                    continue
                  }
                  const r = Math.min(radius, len1 / 2, len2 / 2)
                  const ax = p1.x - (dx1 / len1) * r
                  const ay = p1.y - (dy1 / len1) * r
                  const bx = p1.x + (dx2 / len2) * r
                  const by = p1.y + (dy2 / len2) * r
                  d += ` L ${ax} ${ay} Q ${p1.x} ${p1.y} ${bx} ${by}`
                }
                const last = pts[pts.length - 1]
                d += ` L ${last.x} ${last.y}`
                return d
              }

              // 1. Loop-back arrow (exits bottom center, routes left, enters vertical trunk above loop header)
              if (edge.kind === 'loopback') {
                const gutterX = Math.max(16, 42 - (edge.depth || 0) * 14)
                const dropY = from.cy + from.h / 2 + 15
                const entryY = Math.max(12, to.cy - to.h / 2 - 16)
                const d = roundedOrthoPath([
                  { x: from.cx, y: from.cy + from.h / 2 },
                  { x: from.cx, y: dropY },
                  { x: gutterX, y: dropY },
                  { x: gutterX, y: entryY },
                  { x: to.cx - 1, y: entryY },
                ])
                return (
                  <path
                    key={`edge_${idx}`}
                    d={d}
                    fill="none"
                    stroke={accentColor}
                    strokeWidth="1.45"
                    markerEnd="url(#fc-arrow-accent)"
                  />
                )
              }

              // 2. "No" / False bypass arrow (exits right, routes around body, drops into top center of target)
              if (edge.kind === 'no_bypass') {
                const rightX = Math.min(CANVAS_WIDTH - 22, from.cx + from.w / 2 + 44)
                const startX = edgeX(from, 'right')
                const entryY = to.cy - to.h / 2 - 16
                const d = roundedOrthoPath([
                  { x: startX, y: from.cy },
                  { x: rightX, y: from.cy },
                  { x: rightX, y: entryY },
                  { x: to.cx, y: entryY },
                  { x: to.cx, y: to.cy - to.h / 2 },
                ])
                return (
                  <g key={`edge_${idx}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="1.4"
                      markerEnd="url(#fc-arrow)"
                    />
                    <text
                      x={startX + 10}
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

              // 2b. End-of-`if` branch merging past `else` block into top center of join node
              if (edge.kind === 'if_merge') {
                const mergeX = Math.max(48, from.cx - from.w / 2 - 26)
                const dropY = from.cy + from.h / 2 + 14
                const entryY = to.cy - to.h / 2 - 16
                const d = roundedOrthoPath([
                  { x: from.cx, y: from.cy + from.h / 2 },
                  { x: from.cx, y: dropY },
                  { x: mergeX, y: dropY },
                  { x: mergeX, y: entryY },
                  { x: to.cx, y: entryY },
                  { x: to.cx, y: to.cy - to.h / 2 },
                ])
                return (
                  <path
                    key={`edge_${idx}`}
                    d={d}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="1.4"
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
                    strokeWidth="1.4"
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

                  {type === 'loop_hex' && node.hitBadge && (
                    <g transform={`translate(${cx + w / 2 - 22}, ${cy - h / 2 - 8})`}>
                      <rect
                        width={Math.max(24, node.hitBadge.length * 7 + 10)}
                        height="16"
                        rx="4"
                        fill={isLight ? '#18181b' : '#ffffff'}
                        stroke={accentColor}
                        strokeWidth="1"
                      />
                      <text
                        x={Math.max(24, node.hitBadge.length * 7 + 10) / 2}
                        y="11.5"
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="bold"
                        fontFamily="'JetBrains Mono', Consolas, monospace"
                        fill={isLight ? '#ffffff' : '#000000'}
                      >
                        {node.hitBadge}
                      </text>
                    </g>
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
