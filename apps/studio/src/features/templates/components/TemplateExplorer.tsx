import { useEffect, useRef, useState } from 'react'
import { ExternalLink, Monitor, Smartphone, Tablet } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Template } from '../types'

const PAGES = { home: 'Home', video: 'Video details', live: 'Live details', podcast: 'Podcast details' } as const
const DEVICES = [
  { id: 'desktop', label: 'Desktop', width: 1280, icon: Monitor },
  { id: 'tablet', label: 'Tablet', width: 820, icon: Tablet },
  { id: 'mobile', label: 'Mobile', width: 390, icon: Smartphone },
] as const

const chip = (on: boolean) => cn('inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors', on ? 'bg-[#2A2A30] text-fg' : 'text-muted hover:text-fg')

/** Browse a sample client's real pages (home and details) at desktop, tablet or phone width. The frame scrolls and the links stay inside it. */
export function TemplateExplorer({ t }: { t: Template }) {
  const pages = t.pages ?? ['home']
  const [page, setPage] = useState<keyof typeof PAGES>('home')
  const [device, setDevice] = useState<(typeof DEVICES)[number]['id']>('desktop')
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => e && setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const width = DEVICES.find((d) => d.id === device)!.width
  const scale = w ? Math.min(1, w / width) : 1
  const height = 560
  const variant = page === 'home' ? t.clientId : `${t.clientId}:${page}`
  const src = `/preview.html?kind=client&variant=${variant}`
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Page" className="flex flex-wrap gap-1">
          {pages.map((p) => <button key={p} role="tab" aria-selected={page === p} onClick={() => setPage(p)} className={chip(page === p)}>{PAGES[p]}</button>)}
        </div>
        <div className="flex items-center gap-1">
          <div role="group" aria-label="Device" className="flex gap-1">
            {DEVICES.map(({ id, label, icon: Icon }) => <button key={id} aria-pressed={device === id} aria-label={label} title={label} onClick={() => setDevice(id)} className={chip(device === id)}><Icon className="size-4" />{label}</button>)}
          </div>
          <a href={src} target="_blank" rel="noreferrer" className={cn(chip(false), 'ml-1')}><ExternalLink className="size-4" />Open full size</a>
        </div>
      </div>
      <div ref={box} className="overflow-hidden rounded-[10px] bg-black ring-1 ring-white/5" style={{ height: height * scale }}>
        <div className="mx-auto origin-top" style={{ width: width * scale, height: height * scale }}>
          <iframe key={src + device} title={`${t.name} ${PAGES[page]}`} src={src} className="block origin-top-left border-0" style={{ width, height, transform: `scale(${scale})` }} />
        </div>
      </div>
    </div>
  )
}
