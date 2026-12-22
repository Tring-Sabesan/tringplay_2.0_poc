import { useEffect, useMemo, useRef } from 'react'
import { Film } from 'lucide-react'
import { FitFrame } from './FitFrame'
import { MESSAGE_COMPOSE, MESSAGE_COMPOSE_READY, MESSAGE_COMPOSE_SELECT } from '@showcase/types'
import { EmptyState } from '@/components/ui/empty-state'
import type { TemplateLayout } from '@/features/templates/types'
import type { PageKey, Selection } from '@/features/visual-builder/types/config'
import { toComposeLayout } from './composeLayout'

/**
 * The draft page drawn by the real TringPlay components (/preview.html?kind=compose). Every edit is posted to the frame,
 * and a click on a component inside it selects that layer in the builder.
 */
export function ComposeFrame({ config, page, width, selection, onSelect, content, reloadKey }: {
  config: TemplateLayout; page: PageKey; width: number; selection: Selection; onSelect?: (s: Selection) => void; content: string; reloadKey: number
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const layout = useMemo(() => (page === 'player' ? null : toComposeLayout(config, page, selection, content)), [config, page, selection, content])
  const latest = useRef(layout)
  latest.current = layout

  const send = () => { if (latest.current) frame.current?.contentWindow?.postMessage({ type: MESSAGE_COMPOSE, layout: latest.current }, window.location.origin) }
  useEffect(send, [layout])
  useEffect(() => {
    const h = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return
      const d = e.data as { type?: string; id?: string | null } | null
      if (!d) return
      if (d.type === MESSAGE_COMPOSE_READY) send()
      if (d.type === MESSAGE_COMPOSE_SELECT && onSelect) {
        const id = d.id
        onSelect(!id ? null : id === '__header' ? { kind: 'header' } : id === '__footer' ? { kind: 'footer' } : { kind: 'section', id })
      }
    }
    window.addEventListener('message', h); return () => window.removeEventListener('message', h)
  })

  if (page === 'player') return <EmptyState icon={Film} title="No player page here" className="h-full" description="The preview shows the Home and Details pages. Use Canvas to edit the player page." />
  return (
    <FitFrame width={width} className="overflow-hidden rounded-xl bg-black shadow-pop">
      <iframe key={reloadKey} ref={frame} title="Page preview" src="/preview.html?kind=compose" onLoad={send} className="size-full border-0" />
    </FitFrame>
  )
}
