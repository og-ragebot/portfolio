import * as THREE from 'three'

import { profile } from '@/content/profile'
import { SNIPPETS, type Lang } from './snippets'

export type ScreenMode = 'hero' | 'contact' | 'code'

const COLOR = {
  text: '#dbe4f0',
  keyword: '#b8a0e8',
  string: '#9ad6b2',
  number: '#e4b86a',
  comment: '#55616f',
  fn: '#67d5e8',
  punct: '#8b98a8',
  dim: '#64707f',
  cyan: '#67d5e8',
  lavender: '#b8a0e8',
  mint: '#9ad6b2',
  amber: '#e4b86a',
  red: '#e07a86',
}

const RULES: Record<Lang, [RegExp, string][]> = {
  python: [
    [/#.*/y, COLOR.comment],
    [/[fr]?"(?:[^"\\]|\\.)*"/y, COLOR.string],
    [/[fr]?'(?:[^'\\]|\\.)*'/y, COLOR.string],
    [
      /\b(?:def|class|return|if|elif|else|for|while|in|not|and|or|import|from|as|with|try|except|finally|raise|pass|None|True|False|self|lambda|yield|async|await)\b/y,
      COLOR.keyword,
    ],
    [/\b\d+(?:\.\d+)?\b/y, COLOR.number],
    [/[A-Za-z_]\w*(?=\()/y, COLOR.fn],
    [/[A-Za-z_]\w*/y, COLOR.text],
    [/[{}()[\]:,.;=+\-*/<>!|]+/y, COLOR.punct],
  ],
  html: [
    [/<!--.*?-->/y, COLOR.comment],
    [/<\/?[a-zA-Z][\w-]*/y, COLOR.cyan],
    [/>/y, COLOR.cyan],
    [/"[^"]*"/y, COLOR.string],
    [/\b[a-zA-Z-]+(?==)/y, COLOR.lavender],
    [/&[a-z]+;/y, COLOR.amber],
    [/[A-Za-z][\w-]*/y, COLOR.text],
    [/[=/\s]+/y, COLOR.punct],
  ],
  css: [
    [/\/\*.*?\*\//y, COLOR.comment],
    [/--[\w-]+/y, COLOR.lavender],
    [/#[0-9a-fA-F]{3,8}\b/y, COLOR.number],
    [/"[^"]*"/y, COLOR.string],
    [/\b(?:clamp|var|calc|rgba?|linear-gradient|grid|flex|none)\b/y, COLOR.fn],
    [/\b\d+(?:\.\d+)?(?:px|rem|vw|vh|%|em|s)?\b/y, COLOR.number],
    [/[.#][\w-]+/y, COLOR.amber],
    [/[a-zA-Z-]+(?=\s*:)/y, COLOR.text],
    [/[{}(),:;]/y, COLOR.punct],
  ],
  sql: [
    [/--.*/y, COLOR.comment],
    [/'(?:[^']|'')*'/y, COLOR.string],
    [
      /\b(?:CREATE|TABLE|PRIMARY|KEY|NOT|NULL|UNIQUE|AUTO_INCREMENT|ENUM|DEFAULT|CONSTRAINT|FOREIGN|REFERENCES|SELECT|FROM|WHERE|ORDER|BY|DESC|ASC|INSERT|INTO|VALUES|UPDATE|SET|DELETE|JOIN|ON|AS|AND|OR)\b/iy,
      COLOR.keyword,
    ],
    [/\b(?:INT|VARCHAR|DECIMAL|DATE|TIMESTAMP|ENUM|TEXT)\b/y, COLOR.lavender],
    [/\b\d+(?:\.\d+)?\b/y, COLOR.number],
    [/[A-Za-z_]\w*/y, COLOR.text],
    [/[(),;=.<>]+/y, COLOR.punct],
  ],
}

function tokenize(line: string, language: Lang) {
  const rules = RULES[language]
  const tokens: { text: string; color: string }[] = []
  let index = 0

  while (index < line.length) {
    let matched = false

    for (const [pattern, color] of rules) {
      pattern.lastIndex = index
      const match = pattern.exec(line)
      if (match && match.index === index && match[0].length > 0) {
        tokens.push({ text: match[0], color })
        index += match[0].length
        matched = true
        break
      }
    }

    if (!matched) {
      const character = line[index]
      const previous = tokens[tokens.length - 1]
      if (previous && previous.color === COLOR.text) previous.text += character
      else tokens.push({ text: character, color: COLOR.text })
      index += 1
    }
  }

  return tokens
}

const charCount = (lines: string[]) => lines.reduce((total, line) => total + line.length + 1, 0)

const lineStart = (lines: string[], index: number) => {
  let total = 0
  for (let line = 0; line < index; line++) total += lines[line].length + 1
  return total
}

const MONO = "'JetBrains Mono Variable', ui-monospace, 'SFMono-Regular', monospace"

export interface ScreenTexture {
  texture: THREE.CanvasTexture
  update: (nowMs: number) => void
  dispose: () => void
}

/**
 * Paints a live editor onto a 2D canvas and exposes it as a three texture.
 * Typing, file switching, cursor blink and the terminal are all drawn here,
 * so the monitor is genuinely animated rather than a static image.
 */
export function createScreenTexture(mode: ScreenMode): ScreenTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 500
  const ctx = canvas.getContext('2d')!

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  const snippets = mode === 'hero' ? SNIPPETS : [SNIPPETS[3], SNIPPETS[0]]
  let snippetIndex = 0
  let typed = mode === 'hero' ? Math.round(charCount(SNIPPETS[0].lines) * 0.4) : 0
  let pauseUntil = 0
  let lastDraw = 0

  const drawEditor = (now: number) => {
    const snippet = snippets[snippetIndex]
    const total = charCount(snippet.lines)

    ctx.fillStyle = '#0f151d'
    ctx.fillRect(0, 0, 1200, 500)

    // Window chrome
    ctx.fillStyle = '#0b1016'
    ctx.fillRect(0, 0, 1200, 34)
    const dots = ['#e07a86', '#e4b86a', '#9ad6b2']
    dots.forEach((color, index) => {
      ctx.beginPath()
      ctx.fillStyle = color
      ctx.arc(18 + index * 16, 17, 4, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.fillStyle = COLOR.dim
    ctx.font = `400 11px ${MONO}`
    ctx.fillText('rajmahal — krishna@portfolio', 78, 21)
    ctx.fillStyle = COLOR.mint
    ctx.beginPath()
    ctx.arc(1148, 17, 3.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = COLOR.dim
    ctx.textAlign = 'right'
    ctx.fillText('live', 1138, 21)
    ctx.textAlign = 'left'

    // Explorer
    const sidebar = 188
    ctx.fillStyle = '#0b1016'
    ctx.fillRect(0, 34, sidebar, 466)
    ctx.strokeStyle = 'rgba(40, 51, 65, 0.9)'
    ctx.beginPath()
    ctx.moveTo(sidebar, 34)
    ctx.lineTo(sidebar, 500)
    ctx.stroke()

    ctx.font = `500 10px ${MONO}`
    ctx.fillStyle = COLOR.dim
    ctx.fillText('EXPLORER', 18, 60)
    ctx.fillStyle = COLOR.text
    ctx.font = `500 11.5px ${MONO}`
    ctx.fillText('▾ RAJMAHAL', 14, 84)

    const files = ['app.py', 'concierge.py', 'models.py', 'schema.sql', 'suite.html']
    files.forEach((file, index) => {
      const active = file === snippet.file
      const y = 108 + index * 24
      if (active) {
        ctx.fillStyle = 'rgba(103, 213, 232, 0.1)'
        ctx.fillRect(8, y - 14, sidebar - 16, 22)
        ctx.fillStyle = COLOR.cyan
        ctx.fillRect(8, y - 14, 2, 22)
      }
      ctx.fillStyle = active ? COLOR.text : COLOR.dim
      ctx.font = `400 11.5px ${MONO}`
      ctx.fillText(file, 26, y)
    })

    ctx.fillStyle = COLOR.dim
    ctx.font = `500 10px ${MONO}`
    ctx.fillText('▸ STATIC', 14, 248)
    ctx.fillText('▸ TEMPLATES', 14, 272)
    ctx.fillText('▸ DB', 14, 296)

    // Tabs
    ctx.fillStyle = '#111821'
    ctx.fillRect(sidebar, 34, 1200 - sidebar, 32)
    ctx.fillStyle = '#151b23'
    ctx.fillRect(sidebar, 34, 190, 32)
    ctx.fillStyle = COLOR.cyan
    ctx.fillRect(sidebar, 64, 190, 2)
    ctx.fillStyle = COLOR.text
    ctx.font = `400 11.5px ${MONO}`
    ctx.fillText(snippet.file, sidebar + 16, 55)
    ctx.fillStyle = COLOR.dim
    ctx.fillText('×', sidebar + 168, 55)
    ctx.fillStyle = COLOR.dim
    ctx.fillText('schema.sql', sidebar + 220, 55)

    // Code — the viewport follows the caret so long files stay readable
    const codeTop = 96
    const lineHeight = 23
    const gutterX = sidebar + 18
    const codeX = sidebar + 58
    ctx.font = `400 15px ${MONO}`
    const charWidth = ctx.measureText('M').width || 9
    const maxLines = Math.floor((404 - codeTop) / lineHeight)

    let remaining = typed
    let caretLine = 0
    let caretColumn = 0
    for (let index = 0; index < snippet.lines.length; index++) {
      const line = snippet.lines[index]
      caretLine = index
      if (remaining <= line.length) {
        caretColumn = Math.max(0, remaining)
        break
      }
      remaining -= line.length + 1
      caretColumn = 0
    }

    const offset = Math.max(0, Math.min(caretLine - maxLines + 2, snippet.lines.length - maxLines))
    let caret: { x: number; y: number } | null = null

    for (let visible = 0; visible < maxLines; visible++) {
      const lineIndex = visible + offset
      if (lineIndex >= snippet.lines.length) break
      const line = snippet.lines[lineIndex]
      const y = codeTop + visible * lineHeight

      ctx.fillStyle = '#3d4a58'
      ctx.font = `400 11px ${MONO}`
      ctx.textAlign = 'right'
      ctx.fillText(String(lineIndex + 1), gutterX + 16, y)
      ctx.textAlign = 'left'
      ctx.font = `400 15px ${MONO}`

      const available = Math.max(0, Math.min(line.length, typed - lineStart(snippet.lines, lineIndex)))
      let x = codeX
      let consumed = 0
      for (const token of tokenize(line, snippet.language)) {
        if (consumed >= available) break
        const text = token.text.slice(0, available - consumed)
        ctx.fillStyle = token.color
        ctx.fillText(text, x, y)
        x += text.length * charWidth
        consumed += text.length
      }

      if (lineIndex === caretLine) caret = { x: codeX + caretColumn * charWidth + 1, y }
    }

    if (caret && Math.floor(now / 520) % 2 === 0) {
      ctx.fillStyle = COLOR.cyan
      ctx.fillRect(caret.x, caret.y - 13, 2, 16)
    }

    // Terminal
    const terminalTop = 404
    ctx.fillStyle = '#0a0e13'
    ctx.fillRect(sidebar, terminalTop, 1200 - sidebar, 96)
    ctx.strokeStyle = 'rgba(40, 51, 65, 0.9)'
    ctx.beginPath()
    ctx.moveTo(sidebar, terminalTop)
    ctx.lineTo(1200, terminalTop)
    ctx.stroke()
    ctx.fillStyle = COLOR.dim
    ctx.font = `500 10px ${MONO}`
    ctx.fillText('TERMINAL', sidebar + 18, terminalTop + 20)
    ctx.fillText('OUTPUT', sidebar + 96, terminalTop + 20)
    ctx.font = `400 11.5px ${MONO}`
    ctx.fillStyle = COLOR.mint
    ctx.fillText('› python -m rajmahal.serve', sidebar + 20, terminalTop + 42)
    ctx.fillStyle = COLOR.dim
    ctx.fillText('  * Serving on http://127.0.0.1:5000', sidebar + 20, terminalTop + 60)
    ctx.fillText(`  * DB connected · ${total - typed} chars remaining`, sidebar + 20, terminalTop + 78)

    // Status bar
    ctx.fillStyle = '#0f62a3'
    ctx.fillRect(0, 486, 1200, 14)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
    ctx.font = `400 9.5px ${MONO}`
    ctx.fillText('git: main*', 16, 496)
    ctx.fillText('Python 3.12  UTF-8  LF', sidebar + 16, 496)
    ctx.textAlign = 'right'
    ctx.fillText('RAJMAHAL · Udaipur', 1184, 496)
    ctx.textAlign = 'left'
  }

  const drawContact = () => {
    const gradient = ctx.createLinearGradient(0, 0, 1200, 500)
    gradient.addColorStop(0, '#0b1219')
    gradient.addColorStop(0.55, '#0d1420')
    gradient.addColorStop(1, '#111827')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 1200, 500)

    ctx.globalAlpha = 0.07
    ctx.fillStyle = COLOR.cyan
    ctx.font = `700 300px ${MONO}`
    ctx.fillText('KN', 700, 400)
    ctx.globalAlpha = 1

    ctx.strokeStyle = 'rgba(103, 213, 232, 0.22)'
    ctx.beginPath()
    ctx.moveTo(80, 78)
    ctx.lineTo(80, 120)
    ctx.moveTo(80, 78)
    ctx.lineTo(122, 78)
    ctx.stroke()

    ctx.fillStyle = COLOR.cyan
    ctx.font = `500 14px ${MONO}`
    ctx.fillText('// SIGNAL RECEIVED', 96, 140)

    ctx.fillStyle = '#e6edf3'
    ctx.font = `500 62px 'Bricolage Grotesque Variable', 'Inter Variable', sans-serif`
    ctx.fillText("Let's build", 80, 208)
    ctx.fillText('something.', 80, 272)

    ctx.fillStyle = '#929eaa'
    ctx.font = `400 18px 'Inter Variable', sans-serif`
    ctx.fillText(profile.availability, 82, 322)

    ctx.font = `400 15px ${MONO}`
    ctx.fillStyle = COLOR.lavender
    ctx.fillText('github.com/og-ragebot', 82, 380)
    ctx.fillStyle = COLOR.mint
    ctx.fillText('linkedin.com/in/krishna-naithani', 82, 408)

    ctx.fillStyle = 'rgba(103, 213, 232, 0.9)'
    ctx.font = `400 15px ${MONO}`
    ctx.fillText('>', 82, 456)
    if (Math.floor(Date.now() / 520) % 2 === 0) {
      ctx.fillRect(104, 443, 9, 17)
    }
  }

  const update = (now: number) => {
    if (now - lastDraw < 1000 / 15) return
    lastDraw = now

    if (mode === 'contact') {
      drawContact()
      texture.needsUpdate = true
      return
    }

    const snippet = snippets[snippetIndex]
    const total = charCount(snippet.lines)

    if (now > pauseUntil) {
      if (typed < total) {
        typed = Math.min(total, typed + 2)
      } else {
        pauseUntil = now + 2400
        typed = 0
        snippetIndex = (snippetIndex + 1) % snippets.length
      }
    }

    drawEditor(now)
    texture.needsUpdate = true
  }

  // Paint the first frame immediately so the screen is never blank.
  if (mode === 'contact') drawContact()
  else drawEditor(0)
  texture.needsUpdate = true

  return {
    texture,
    update,
    dispose: () => texture.dispose(),
  }
}
