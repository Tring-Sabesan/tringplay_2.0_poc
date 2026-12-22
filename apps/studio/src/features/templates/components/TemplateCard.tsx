import { useEffect, useRef, useState } from 'react'
import { Check, Eye } from 'lucide-react'
import { MESSAGE_COMPOSE, MESSAGE_COMPOSE_READY } from '@showcase/types'
import { toComposeLayout } from '@/features/preview/composeLayout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ComposeFrame } from '@/features/preview/ComposeFrame'
import type { Template } from '../types'
import { CategoryTag } from './CategoryTag'
import { TemplateExplorer } from './TemplateExplorer'

/** A real home page (a sample client's, or a built layout): an iframe of /preview.html, scaled down to the tile's width. */
export function LiveThumb({ clientId, layout, className }: { clientId?: string; layout?: Template['layout']; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => e && setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const scale = w / 1280
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    if (!layout) return
    const h = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || (e.data as { type?: string } | null)?.type !== MESSAGE_COMPOSE_READY) return
      frame.current?.contentWindow?.postMessage({ type: MESSAGE_COMPOSE, layout: toComposeLayout(layout, 'home', null, 'client-a') }, window.location.origin)
    }
    window.addEventListener('message', h)
    return () => window.removeEventListener('message', h)
  }, [layout])
  return (
    <div ref={box} className={cn('relative aspect-[1280/800] w-full overflow-hidden rounded-[10px] bg-black', className)}>
      {w > 0 && <iframe ref={frame} title={clientId ?? 'Template preview'} loading="lazy" tabIndex={-1} src={layout ? '/preview.html?kind=compose' : `/preview.html?kind=client&variant=${clientId}`}
        className="pointer-events-none absolute left-0 top-0 origin-top-left border-0" style={{ width: 1280, height: 800, transform: `scale(${scale})` }} />}
    </div>
  )
}

export function TemplateThumb({ t, className }: { t: Template; className?: string }) {
  if (t.clientId || t.layout) return <LiveThumb clientId={t.clientId} layout={t.layout} />
  return (
    <div className={cn('flex h-[168px] flex-col gap-2 overflow-hidden rounded-[10px] bg-surface-2 p-4', className)}>
      <div className="h-16 shrink-0 rounded-md" style={{ background: `color-mix(in srgb, ${t.accent} 80%, #111113)` }} />
      <div className="flex gap-1.5">{[0, 1, 2, 3].map((i) => <div key={i} className="h-11 flex-1 rounded bg-surface-3" />)}</div>
      <div className="h-1.5 w-2/5 rounded-sm bg-surface-3" />
    </div>
  )
}

export function TemplateCard({ t, selected, recommended, onSelect, onPreview }: { t: Template; selected?: boolean; recommended?: boolean; onSelect?: () => void; onPreview: () => void }) {
  const shown = t.sections.slice(0, 3), more = t.sections.length - shown.length
  return (
    <div className={cn('group flex flex-col gap-3.5 rounded-xl p-2 pb-3.5 transition-colors duration-150', selected ? 'bg-brand-tint shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--brand)_45%,transparent)]' : 'hover:bg-surface-2/60')}>
      <div className="relative">
        <TemplateThumb t={t} className={selected ? 'bg-surface-3' : undefined} />
        <CategoryTag category={t.category} overlay className="absolute left-2.5 top-2.5 shadow-md" />
        {selected && <span className="absolute right-2.5 top-2.5 grid size-5 place-items-center rounded-full bg-brand text-brand-fg"><Check className="size-3" strokeWidth={3} /></span>}
      </div>
      <div className="flex-1 space-y-1 px-1.5">
        <div className="flex items-center gap-2"><h3 className="truncate text-[15px] font-semibold leading-[22px]">{t.name}</h3>{recommended && <Badge tone="brand">Recommended</Badge>}</div>
        <p className="text-[13px] leading-5 text-muted">{t.description}</p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs text-faint">{shown.map((s, i) => <span key={s}>{s}{i < shown.length - 1 || more > 0 ? ',' : ''}</span>)}{more > 0 && <span>+{more}</span>}</div>
      </div>
      <div className="flex gap-2 px-1.5">
        <Button size="sm" variant="ghost" onClick={onPreview}><Eye />Preview</Button>
        {onSelect && <Button size="sm" variant={selected ? 'primary' : 'secondary'} className="flex-1" onClick={onSelect}>{selected && <Check />}{selected ? 'Selected' : 'Select'}</Button>}
      </div>
    </div>
  )
}

export function TemplatePreview({ t }: { t: Template }) {
  if (t.layout) return (
    <div className="space-y-4">
      <CategoryTag category={t.category} />
      {t.description && <p className="text-sm leading-[22px] text-muted">{t.description}</p>}
      <div className="h-[60vh]"><ComposeFrame config={t.layout} page="home" width={1100} selection={null} content="client-a" reloadKey={0} /></div>
    </div>
  )
  if (t.clientId) return (
    <div className="space-y-6">
      <CategoryTag category={t.category} />
      <TemplateExplorer t={t} />
      <div className="grid gap-6 text-sm md:grid-cols-2">
        <div><h4 className="mb-1.5 text-[15px] font-semibold">Included sections</h4><ul className="list-inside list-disc space-y-0.5 text-muted">{t.sections.map((s) => <li key={s}>{s}</li>)}</ul></div>
        <div className="space-y-5"><p className="leading-[22px] text-muted">{t.description}</p><div><h4 className="mb-1.5 text-[15px] font-semibold">Supported features</h4><div className="flex flex-wrap gap-1.5">{t.features.map((f) => <Badge key={f}>{f}</Badge>)}</div></div></div>
      </div>
    </div>
  )
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <TemplateThumb t={t} className="h-56" />
      <div className="space-y-5 text-sm">
        <CategoryTag category={t.category} />
        <p className="leading-[22px] text-muted">{t.description}</p>
        <div><h4 className="mb-1.5 text-[15px] font-semibold">Included sections</h4><ul className="list-inside list-disc space-y-0.5 text-muted">{t.sections.map((s) => <li key={s}>{s}</li>)}</ul></div>
        <div><h4 className="mb-1.5 text-[15px] font-semibold">Supported features</h4><div className="flex flex-wrap gap-1.5">{t.features.map((f) => <Badge key={f}>{f}</Badge>)}</div></div>
      </div>
    </div>
  )
}
