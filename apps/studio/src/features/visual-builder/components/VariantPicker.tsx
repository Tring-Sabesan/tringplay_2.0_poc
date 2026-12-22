import { cn } from '@/lib/utils'
import { CARD_DIMS } from '@/features/preview/renderer/sample'
import type { CardVariant, HeroVariant } from '../types/config'

const grid = 'grid grid-cols-4 gap-1.5'
const Cell = ({ on, label, onClick, children }: { on: boolean; label: string; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" aria-pressed={on} aria-label={label} onClick={onClick} className={cn('group flex flex-col items-center gap-1.5 rounded-lg px-1 pb-2 pt-2.5 transition-colors duration-150 focus-visible:[box-shadow:var(--focus-ring)] focus-visible:outline-none', on ? 'bg-brand-tint ring-1 ring-inset ring-brand' : 'bg-surface-3 hover:bg-surface-3/70')}>
    <div className="grid h-8 place-items-center">{children}</div>
    <span className={cn('text-xs capitalize', on ? 'font-medium text-brand' : 'text-muted')}>{label}</span>
  </button>
)

export function CardVariantPicker({ value, options, onChange }: { value: CardVariant; options: readonly CardVariant[]; onChange: (v: CardVariant) => void }) {
  return (
    <div className={grid}>
      {options.map((v) => {
        const d = CARD_DIMS[v]
        const [a, b] = d.ar.split('/').map(Number)
        const portrait = a < b
        return (
          <Cell key={v} on={value === v} label={v} onClick={() => onChange(v)}>
            <span className={cn('block bg-current opacity-30 group-aria-pressed:opacity-60', v === 'rounded' ? 'rounded-xl' : 'rounded-[3px]', value === v ? 'text-brand' : 'text-fg')} style={{ aspectRatio: d.ar, [portrait ? 'height' : 'width']: portrait ? 28 : v === 'square' ? 28 : v === 'compact' ? 22 : 34 }} />
          </Cell>
        )
      })}
    </div>
  )
}

const HERO_GLYPH: Record<HeroVariant, React.ReactNode> = {
  full: <div className="flex h-7 w-10 items-end rounded-[3px] bg-current/30 p-1"><i className="h-1 w-5 rounded-full bg-current" /></div>,
  split: <div className="flex h-7 w-10 items-center gap-1 rounded-[3px] bg-current/10 p-1"><i className="h-1 w-3 rounded-full bg-current" /><i className="h-5 flex-1 rounded-[2px] bg-current/40" /></div>,
  carousel: <div className="relative flex h-7 w-10 items-end rounded-[3px] bg-current/30 p-1"><i className="absolute bottom-0.5 right-1 flex gap-0.5"><b className="h-0.5 w-1.5 rounded bg-current" /><b className="size-0.5 rounded bg-current/60" /><b className="size-0.5 rounded bg-current/60" /></i><i className="h-1 w-4 rounded-full bg-current" /></div>,
  banner: <div className="flex h-4 w-10 items-end rounded-[3px] bg-current/30 p-1"><i className="h-0.5 w-4 rounded-full bg-current" /></div>,
  minimal: <div className="flex h-7 w-10 flex-col justify-center gap-1 rounded-[3px] border border-current/30 px-1.5"><i className="h-1 w-5 rounded-full bg-current" /><i className="h-0.5 w-7 rounded-full bg-current/50" /></div>,
}
export function HeroVariantPicker({ value, options, onChange }: { value: HeroVariant; options: readonly HeroVariant[]; onChange: (v: HeroVariant) => void }) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {options.map((v) => <Cell key={v} on={value === v} label={v} onClick={() => onChange(v)}><span className={value === v ? 'text-brand' : 'text-muted'}>{HERO_GLYPH[v]}</span></Cell>)}
    </div>
  )
}
