import { useEffect, useRef, useState } from 'react'
import { CornerDownLeft, TerminalSquare } from 'lucide-react'

import { toggleTheme } from '@/hooks/useTheme'
import { PROMPT, runCommand, type TermLine, type Tone } from '@/lib/terminal'
import { SectionHeading } from '../ui/SectionHeading'

interface Entry {
  id: number
  command: string
  lines: TermLine[]
}

const BANNER: TermLine[] = [
  { text: 'krishna-os 1.0 · portfolio shell', tone: 'muted' },
  { text: 'Type `help` to see the available commands.', tone: 'muted' },
]

const toneClass: Record<Tone, string> = {
  text: 'text-fg/90',
  muted: 'text-muted',
  cyan: 'text-cyan',
  lavender: 'text-lavender',
  mint: 'text-mint',
  amber: 'text-amber',
  error: 'text-[#e07a86]',
}

function Line({ line }: { line: TermLine }) {
  if (!line.text) return <div className="h-2" />

  const parts = line.text.split(/(https?:\/\/\S+)/g)
  return (
    <div className={`whitespace-pre-wrap ${toneClass[line.tone ?? 'text']}`}>
      {parts.map((part, index) =>
        /^https?:\/\//.test(part) ? (
          <a
            key={`${part}-${index}`}
            href={part}
            target="_blank"
            rel="noreferrer noopener"
            className="underline decoration-cyan/40 underline-offset-2 hover:text-cyan"
          >
            {part}
          </a>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        ),
      )}
    </div>
  )
}

export function TerminalSection() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const output = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!output.current) return
    output.current.scrollTop = output.current.scrollHeight
  }, [entries])

  const submit = (raw: string) => {
    const result = runCommand(raw)
    const command = raw.trim()

    if (result.clear) {
      setEntries([])
      setValue('')
      return
    }

    if (result.effect === 'toggle-theme') toggleTheme()

    if (!command) {
      setValue('')
      return
    }

    setHistory((current) => [command, ...current.filter((item) => item !== command)].slice(0, 30))
    setHistoryIndex(-1)
    setEntries((current) => [
      ...current.slice(-40),
      { id: Date.now() + Math.random(), command, lines: result.lines ?? [] },
    ])
    setValue('')
  }

  return (
    <section id="terminal" className="relative py-24 sm:py-32">
      <div className="wrap">
        <SectionHeading
          index="06"
          eyebrow="Terminal"
          title={
            <>
              Say it in the <span className="text-lavender">Terminal</span>.
            </>
          }
          lede="A small shell that only knows about this portfolio — no system commands are executed."
        />

        <div
          data-reveal
          onClick={() => input.current?.focus()}
          className="mt-14 overflow-hidden rounded-2xl border border-line/80 bg-[#0a0e13] shadow-[0_40px_120px_-60px_rgba(0,0,0,0.95)]"
        >
          <div className="flex items-center gap-3 border-b border-white/8 bg-[#0d1218] px-4 py-3">
            <div className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-[#e07a86]" />
              <span className="size-2.5 rounded-full bg-[#e4b86a]" />
              <span className="size-2.5 rounded-full bg-[#9ad6b2]" />
            </div>
            <span className="flex items-center gap-2 font-mono text-[10.5px] text-[#64707f]">
              <TerminalSquare size={12} aria-hidden />
              krishna@portfolio — zsh
            </span>
            <span className="ml-auto hidden font-mono text-[9.5px] tracking-[0.16em] text-[#67d5e8]/70 uppercase sm:block">
              80×24
            </span>
          </div>

          <div
            ref={output}
            role="log"
            aria-live="polite"
            aria-label="Terminal output"
            className="terminal-scroll h-[360px] overflow-y-auto px-4 py-4 font-mono text-[12px] leading-[1.75] sm:h-[420px] sm:px-6"
          >
            <div className="text-[#4f5b68]">
              Last login: today on ttys001
              <br />
              {BANNER.map((line, index) => (
                <Line key={`banner-${index}`} line={line} />
              ))}
            </div>

            {entries.map((entry) => (
              <div key={entry.id} className="mt-3">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-[#9ad6b2]">{PROMPT}</span>
                  <span className="text-[#e6edf3]">{entry.command}</span>
                </div>
                {entry.lines.length > 0 && (
                  <div className="mt-1.5">
                    {entry.lines.map((line, index) => (
                      <Line key={`${entry.id}-${index}`} line={line} />
                    ))}
                  </div>
                )}
              </div>
            ))}

            <form
              onSubmit={(event) => {
                event.preventDefault()
                submit(value)
              }}
              className="mt-3 flex flex-wrap items-baseline gap-x-2"
            >
              <label htmlFor="terminal-input" className="text-[#9ad6b2]">
                {PROMPT}
              </label>
              <input
                id="terminal-input"
                ref={input}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowUp') {
                    event.preventDefault()
                    if (!history.length) return
                    const nextIndex = Math.min(historyIndex + 1, history.length - 1)
                    setHistoryIndex(nextIndex)
                    setValue(history[nextIndex])
                  }
                  if (event.key === 'ArrowDown') {
                    event.preventDefault()
                    const nextIndex = historyIndex - 1
                    setHistoryIndex(nextIndex)
                    setValue(nextIndex >= 0 ? history[nextIndex] : '')
                  }
                }}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                aria-label="Terminal command"
                className="min-w-0 flex-1 bg-transparent text-[#e6edf3] caret-[#67d5e8] outline-none"
              />
              <button
                type="submit"
                className="ml-auto hidden items-center gap-1 font-mono text-[10px] text-[#55616f] transition-colors hover:text-[#67d5e8] sm:flex"
              >
                run
                <CornerDownLeft size={11} aria-hidden />
              </button>
            </form>
          </div>
        </div>

        <p className="mt-4 font-mono text-[10px] tracking-[0.14em] text-muted/70 uppercase">
          ↑ ↓ command history · try `theme`, `rajmahal`, `github`
        </p>
      </div>
    </section>
  )
}
