import type { CSSProperties } from 'react'
import type { ClientConfig, PageElement } from '@/features/visual-builder/types/config'
import { DETAIL, SAMPLE, gradient } from './sample'
import { Selectable } from './context'

const st = (e: PageElement): CSSProperties => ({ fontSize: e.fontSize, fontWeight: e.weight, color: e.color ?? undefined, marginBottom: e.spacing })

function MiniRail({ title, style, offset }: { title: string; style: CSSProperties; offset: number }) {
  return (
    <div>
      <div style={style}>{title}</div>
      <div className="flex gap-3 overflow-hidden">{SAMPLE.map((s, i) => <div key={i} className="w-36 shrink-0"><div className="aspect-video rounded-md" style={{ background: gradient(i + offset) }} /><div className="mt-1 truncate text-xs">{s[0]}</div></div>)}</div>
    </div>
  )
}

export function DetailsPreview({ config }: { config: ClientConfig }) {
  const { theme, details } = config
  const els = details.elements.filter((e) => e.visible)
  const by = (id: string) => els.find((e) => e.id === id)
  const sel = (id: string) => ({ kind: 'element', page: 'details', id }) as const
  const wrap = (e: PageElement | undefined, body: (e: PageElement) => React.ReactNode, className = '') => e && <Selectable key={e.id} sel={sel(e.id)} label={e.label} className={className}>{body(e)}</Selectable>
  const poster = by('poster')
  const meta = ['genre', 'year', 'duration', 'rating'].map(by).filter((e): e is PageElement => !!e)
  const buttons = ['watch', 'subscribe', 'watchlist'].map(by).filter((e): e is PageElement => !!e)
  const bgGrad = ['immersive', 'cinematic', 'backdrop'].includes(details.layout) ? `linear-gradient(to top, ${theme.background} 20%, transparent), ${gradient(5)}` : undefined
  const info = (
    <div className="min-w-0 flex-1">
      {by('title') && wrap(by('title'), (e) => <h1 style={st(e)}>{DETAIL.title}</h1>)}
      <div className="flex flex-wrap gap-x-3">{meta.map((e) => wrap(e, () => (
        <span className={e.id === 'rating' ? 'rounded border border-current px-1.5' : 'opacity-80'} style={{ ...st(e), marginBottom: e.spacing }}>{DETAIL[e.id as 'genre' | 'year' | 'duration' | 'rating']}</span>))) }</div>
      {wrap(by('description'), (e) => <p className="max-w-xl opacity-85" style={st(e)}>{DETAIL.description}</p>)}
      {wrap(by('cast'), (e) => <p className="opacity-70" style={st(e)}>{DETAIL.cast}</p>)}
      <div className="flex flex-wrap gap-2">{buttons.map((e) => wrap(e, () => (
        <span className="inline-block rounded-md px-4 py-2" style={{ ...st(e), marginBottom: 0, background: e.id === 'watch' ? 'var(--btn-bg)' : 'rgba(255,255,255,.14)', color: e.color ?? (e.id === 'watch' ? 'var(--btn-fg)' : '#fff'), borderRadius: 'var(--radius)' }}>{e.label}</span>)))}</div>
    </div>
  )
  return (
    <div style={{ background: bgGrad }}>
      <div className={`p-8 ${details.layout === 'stacked' ? 'flex flex-col gap-6' : 'flex gap-8'}`}>
        {poster && wrap(poster, () => <div className="aspect-[2/3] w-48 rounded-lg shadow-xl" style={{ background: gradient(0), borderRadius: theme.radius }} />, 'shrink-0')}
        {info}
      </div>
      <div className="space-y-6 px-8 pb-10">
        {wrap(by('related'), (e) => <MiniRail title="More like this" style={st(e)} offset={1} />)}
        {wrap(by('recommended'), (e) => <MiniRail title="Recommended for you" style={st(e)} offset={4} />)}
      </div>
    </div>
  )
}
