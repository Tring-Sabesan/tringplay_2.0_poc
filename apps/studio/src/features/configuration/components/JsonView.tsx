import { useRef } from 'react'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
export function highlight(src: string): string {
  return esc(src).replace(/("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g, (_m, str: string, colon: string, kw: string, num: string) =>
    str ? (colon ? `<span class="text-[#9DBBFF]">${str}</span>${colon}` : `<span class="text-[#8FD6A8]">${str}</span>`) : kw ? `<span class="text-[#E9B872]">${kw}</span>` : `<span class="text-[#E9B872]">${num}</span>`
  )
}
const mono = 'font-mono text-[13px] leading-[22px] py-4 pr-4 whitespace-pre'

/** Read-only highlighted block. */
export const JsonBlock = ({ text, className = '' }: { text: string; className?: string }) => <pre className={`${mono} text-fg overflow-auto pl-4 ${className}`} dangerouslySetInnerHTML={{ __html: highlight(text) }} />

/** Editable JSON: a transparent textarea over a highlighted layer, with a line-number gutter. */
export function JsonEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const pre = useRef<HTMLPreElement>(null)
  const gutter = useRef<HTMLPreElement>(null)
  const lines = value.split('\n').length
  const nums = Array.from({ length: lines }, (_, i) => i + 1).join('\n')
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl bg-[#0D0D0F] focus-within:shadow-[var(--focus-ring)]">
      <div className="flex min-h-0 flex-1">
        <pre ref={gutter} aria-hidden className="w-14 shrink-0 overflow-hidden py-4 pr-4 text-right font-mono text-[13px] leading-[22px] text-[#4A4A52] select-none">
          {nums}
        </pre>
        <div className="relative min-h-0 flex-1">
          <pre ref={pre} aria-hidden className={`${mono} text-fg pointer-events-none absolute inset-0 overflow-hidden`} dangerouslySetInnerHTML={{ __html: highlight(value) + '\n' }} />
          <textarea
            aria-label="JSON configuration"
            spellCheck={false}
            wrap="off"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={(e) => {
              const t = e.currentTarget
              if (pre.current) {
                pre.current.scrollTop = t.scrollTop
                pre.current.scrollLeft = t.scrollLeft
              }
              if (gutter.current) gutter.current.scrollTop = t.scrollTop
            }}
            className={`${mono} absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent text-transparent caret-white outline-none`}
          />
        </div>
      </div>
      <div className="text-faint flex items-center justify-between px-4 py-2 font-mono text-xs">
        <span>{lines.toLocaleString()} lines</span>
        <span>{(new Blob([value]).size / 1024).toFixed(1)} KB</span>
      </div>
    </div>
  )
}
