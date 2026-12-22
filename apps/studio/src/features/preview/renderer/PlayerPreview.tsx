import type { CSSProperties } from 'react'
import { ArrowLeft, Pause, SkipBack, SkipForward } from 'lucide-react'
import type { ClientConfig, PageElement } from '@/features/visual-builder/types/config'
import { DETAIL, SAMPLE, gradient } from './sample'
import { Selectable } from './context'

const st = (e: PageElement): CSSProperties => ({ fontSize: e.fontSize, fontWeight: e.weight, color: e.color ?? undefined, marginBottom: e.spacing })

export function PlayerPreview({ config }: { config: ClientConfig }) {
  const { player, theme } = config
  const els = player.elements.filter((e) => e.visible)
  const by = (id: string) => els.find((e) => e.id === id)
  const sel = (id: string) => ({ kind: 'element', page: 'player', id }) as const
  const w = (id: string, body: (e: PageElement) => React.ReactNode, cls = '') => { const e = by(id); return e && <Selectable sel={sel(id)} label={e.label} className={cls}>{body(e)}</Selectable> }
  const title = w('title', (e) => <h1 style={st(e)}>{DETAIL.title} · S1 E3</h1>)
  const desc = w('description', (e) => <p className="max-w-lg opacity-80" style={st(e)}>{DETAIL.description}</p>)
  const infoBlock = <>{title}{desc}</>
  return (
    <div className="p-4 text-white" style={{ background: player.background, minHeight: 520 }}>
      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <div>
          <div className="relative aspect-video overflow-hidden rounded-lg" style={{ background: gradient(3) }}>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
            <div className="absolute left-3 top-3 z-10">{w('back', () => <span className="flex items-center gap-1 rounded-full bg-black/50 px-3 py-1 text-xs"><ArrowLeft className="size-3" />Back</span>)}</div>
            {player.infoPlacement === 'overlay' && <div className="absolute inset-x-4 bottom-14 z-10">{infoBlock}</div>}
            <div className="absolute inset-x-4 bottom-3 z-10 flex items-center gap-3">
              {w('prev', () => <span className="flex items-center gap-1 text-xs"><SkipBack className="size-4" />Prev</span>)}
              <Pause className="size-5" />
              {w('next', () => <span className="flex items-center gap-1 text-xs">Next<SkipForward className="size-4" /></span>)}
              <div className="h-1 flex-1 rounded bg-white/30"><div className="h-full w-1/3 rounded" style={{ background: theme.primary }} /></div>
              <span className="text-[11px]">34:12 / 1:48:00</span>
            </div>
          </div>
          {player.infoPlacement === 'below' && <div className="mt-3">{infoBlock}</div>}
        </div>
        {w('episodes', (e) => (
          <div className="rounded-lg p-2" style={{ background: theme.surface }}>
            <div style={st(e)}>Episodes</div>
            {SAMPLE.slice(0, 5).map((s, i) => <div key={i} className="flex items-center gap-2 rounded p-1.5 text-xs"><div className="h-9 w-16 rounded" style={{ background: gradient(i + 2) }} /><span className="truncate">{i + 1}. {s[0]}</span></div>)}
          </div>
        ))}
      </div>
      <div className="mt-4">{w('related', (e) => (
        <div><div style={st(e)}>Up next</div><div className="flex gap-3 overflow-hidden">{SAMPLE.map((s, i) => <div key={i} className="w-36 shrink-0"><div className="aspect-video rounded-md" style={{ background: gradient(i + 6) }} /><div className="mt-1 truncate text-xs">{s[0]}</div></div>)}</div></div>
      ))}</div>
    </div>
  )
}
