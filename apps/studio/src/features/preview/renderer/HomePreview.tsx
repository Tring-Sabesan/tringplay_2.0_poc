import type { CSSProperties } from 'react'
import { Play, Info } from 'lucide-react'
import { componentDef } from '@/features/visual-builder/data/components'
import type { BlockSection, ClientConfig, HeroSection, RailSection } from '@/features/visual-builder/types/config'
import { CARD_DIMS, SAMPLE, gradient } from './sample'
import { EditableText, Selectable } from './context'

export function Card({ rail, i }: { rail: RailSection; i: number }) {
  const d = CARD_DIMS[rail.card]
  const r = rail.card === 'rounded' ? d.r : rail.radius
  const [title, meta] = SAMPLE[i % SAMPLE.length]
  return (
    <div className={`shrink-0 transition-transform duration-200 ${rail.hoverZoom ? 'hover:scale-105' : ''}`} style={{ width: d.w }}>
      <div className="relative overflow-hidden" style={{ aspectRatio: d.ar, borderRadius: r, background: gradient(i), boxShadow: 'var(--card-shadow)' }}>
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute inset-0" style={{ background: 'var(--card-overlay)' }} />
        {(rail.card === 'portrait' || rail.card === 'featured') && <span className="absolute inset-x-2 bottom-2 text-[11px] font-extrabold uppercase leading-tight tracking-wide text-white drop-shadow-[0_1px_4px_rgba(0,0,0,.8)]">{title}</span>}
        {rail.card === 'live' && <span className="absolute bottom-1.5 left-2 right-2 truncate text-[10px] font-semibold text-white/90">Live now · {1 + (i % 4)}.{i}K watching</span>}
        {rail.showBadge && rail.card === 'live' && <span className="absolute left-1.5 top-1.5 rounded bg-red-600 px-1.5 text-[10px] font-bold text-white">● LIVE</span>}
        {rail.showBadge && rail.card !== 'live' && i % 3 === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-black/60 px-1.5 text-[10px] font-semibold text-white">NEW</span>}
        {rail.card === 'continue' && <div className="absolute inset-x-0 bottom-0 h-1 bg-white/30"><div className="h-full bg-white" style={{ width: `${30 + i * 9}%` }} /></div>}
      </div>
      {rail.showTitle && <div className="mt-1.5 truncate text-xs font-medium">{title}</div>}
      {rail.showMeta && rail.card !== 'compact' && <div className="truncate text-[11px] opacity-60">{meta}</div>}
    </div>
  )
}

function Hero({ s }: { s: HeroSection }) {
  const sel = { kind: 'section', id: s.id } as const
  const align = { left: 'items-start text-left', center: 'items-center text-center', right: 'items-end text-right' }[s.align]
  const h = s.variant === 'banner' ? Math.min(s.height, 180) : s.variant === 'minimal' ? undefined : s.height
  const bg: CSSProperties = s.variant === 'minimal' ? {} : { background: gradient(0), height: h }
  const text = (
    <div className={`relative z-10 flex flex-col gap-2 ${align}`}>
      <EditableText sel={sel} value={s.title} className="text-4xl font-extrabold tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,.6)]" style={{ fontFamily: 'var(--heading-font)' }} />
      <div className="flex items-center gap-2 text-[11px] font-medium opacity-90"><span className="rounded border border-white/40 px-1">4K</span><span>2024</span><span>·</span><span>Thriller</span><span>·</span><span>1h 48m</span></div>
      {s.showDescription && <p className="max-w-md text-sm opacity-80">{s.description}</p>}
      {s.showButtons && <div className="mt-1 flex gap-2">
        <span className="flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold text-white" style={{ background: 'var(--btn-bg)', color: 'var(--btn-fg)', borderRadius: 'var(--radius)' }}><Play className="size-3" />{s.primaryLabel}</span>
        <span className="flex items-center gap-1 rounded-md bg-white/15 px-3 py-1.5 text-xs font-semibold"><Info className="size-3" />{s.secondaryLabel}</span>
      </div>}
    </div>
  )
  return (
    <Selectable sel={sel} label={`Hero · ${s.variant}`}>
      {s.variant === 'split' ? (
        <div className="grid grid-cols-2 items-center gap-6 p-8" style={{ minHeight: s.height }}>{text}<div className="aspect-video rounded-lg" style={{ background: gradient(0) }} /></div>
      ) : (
        <div className={`relative flex ${s.variant === 'minimal' ? 'px-8 py-10' : 'items-end p-8'}`} style={bg}>
          {s.variant !== 'minimal' && <div className="absolute inset-0" style={{ background: `linear-gradient(to top, rgba(0,0,0,${s.overlay / 100}), transparent)` }} />}
          {text}
          {s.variant === 'carousel' && <div className="absolute bottom-3 right-4 z-10 flex gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 rounded-full ${i === 0 ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`} />)}</div>}
        </div>
      )}
    </Selectable>
  )
}

/** Canvas stand-in for a showcase component; the Preview mode draws the real one. */
function BlockTile({ s }: { s: BlockSection }) {
  const def = componentDef(s.component)
  const Icon = def.icon
  return (
    <Selectable sel={{ kind: 'section', id: s.id }} label={`${def.label} · ${s.look}`} className="px-6 py-3">
      <div className="flex items-center gap-3 rounded-lg border border-dashed border-white/20 bg-white/5 px-4 py-6">
        <Icon className="size-5 opacity-70" strokeWidth={1.75} />
        <div className="min-w-0"><div className="truncate text-sm font-semibold">{s.title}</div><div className="truncate text-xs opacity-60">{def.label} · {s.look}</div></div>
      </div>
    </Selectable>
  )
}

export function HomePreview({ config }: { config: ClientConfig }) {
  const { header: h, theme } = config
  return (
    <>
      <Selectable sel={{ kind: 'header' }} label="Header" className={h.sticky ? 'sticky top-0 z-30' : ''} style={{ background: h.background }}>
        <div className="flex items-center gap-6 px-6 py-3">
          <span className="font-bold" style={{ fontSize: h.logoSize, color: theme.primary }}>{h.logoText}</span>
          <nav className="flex gap-4 text-sm">
            {h.items.filter((i) => i.visible).map((i) => (
              <Selectable key={i.id} sel={{ kind: 'nav', id: i.id }} label="Menu" className="px-1"><EditableText sel={{ kind: 'nav', id: i.id }} value={i.label} className="opacity-80" /></Selectable>
            ))}
          </nav>
        </div>
      </Selectable>
      {config.home.sections.filter((s) => s.visible).map((s) =>
        s.kind === 'hero' ? <Hero key={s.id} s={s} /> : s.kind === 'block' ? <BlockTile key={s.id} s={s} /> : (
          <Selectable key={s.id} sel={{ kind: 'section', id: s.id }} label={`Rail · ${s.card}`} className="px-6 py-4">
            <EditableText sel={{ kind: 'section', id: s.id }} value={s.title} className="mb-2 block text-base font-semibold" style={{ fontFamily: 'var(--heading-font)' }} />
            <div className="flex overflow-hidden" style={{ gap: s.gap }}>{SAMPLE.map((_, i) => <Card key={i} rail={s} i={i} />)}</div>
          </Selectable>
        ))}
      <div className="h-10" />
    </>
  )
}
