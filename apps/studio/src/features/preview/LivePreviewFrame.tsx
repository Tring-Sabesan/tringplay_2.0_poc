import { Spinner } from '@/components/ui/spinner'
import { FitFrame } from './FitFrame'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Radio } from 'lucide-react'
import { useContentClient } from '@/features/visual-builder/hooks/useContentClient'
import { loadShowcaseClients } from '../../../showcase-host/clients'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'
import type { ClientConfig, PageKey } from '@/features/visual-builder/types/config'
import { configMessage, previewUrl } from './livePreview'

const SAMPLE_IDS = new Set(loadShowcaseClients().map((c) => c.client.id))

/** Embeds the hosted TringPlay app for a configuration ID, mirroring draft changes via postMessage. */
export function LivePreviewFrame({ config, page, width, reloadKey }: { config: ClientConfig; page: PageKey; width: number; reloadKey: number }) {
  const ref = useRef<HTMLIFrameElement>(null)
  const [loaded, setLoaded] = useState(false)
  const src = useMemo(() => previewUrl(config.id, page), [config.id, page])
  const origin = useMemo(() => { try { return src ? new URL(src).origin : '*' } catch { return '*' } }, [src])
  const latest = useRef({ config, page })
  latest.current = { config, page }

  const send = () => ref.current?.contentWindow?.postMessage(configMessage(latest.current.config.id, latest.current.page, latest.current.config), origin)

  // Reset the loading veil whenever the app has to re-navigate.
  useEffect(() => setLoaded(false), [src, reloadKey])
  // Push draft edits (debounced) once the app is up.
  useEffect(() => { if (!loaded) return; const t = setTimeout(send, 120); return () => clearTimeout(t) })
  // The app can ask for the config when it boots.
  useEffect(() => {
    const h = (e: MessageEvent) => { if (e.source === ref.current?.contentWindow && e.data?.source === 'tringplay-app' && e.data.type === 'ready') send() }
    window.addEventListener('message', h); return () => window.removeEventListener('message', h)
  })

  // No hosted app: show the client's own home page, drawn from its files in `clients/<id>/`.
  const contentClient = useContentClient(config.id)
  const original = SAMPLE_IDS.has(config.id) ? config.id : contentClient
  if (!src && page !== 'home') return <EmptyState icon={Radio} title="Home page only" className="h-full" description="The Live app view shows the client’s home page. Use Preview for the details page." />
  if (!src)
    return (
      <FitFrame width={width} className="overflow-hidden rounded-xl bg-black shadow-pop">
        <iframe key={`${original}-${reloadKey}`} src={`/preview.html?kind=client&variant=${original}`} title={`${original} home page`} className="size-full border-0" />
      </FitFrame>
    )
  return (
    <FitFrame width={width} className="relative overflow-hidden rounded-xl bg-surface shadow-pop">
      <iframe key={reloadKey} ref={ref} src={src} title="Live preview" onLoad={() => { setLoaded(true); send() }} className={cn('size-full border-0 bg-white transition-opacity duration-300', loaded ? 'opacity-100' : 'opacity-0')} />
      <div aria-hidden={loaded} className={cn('pointer-events-none absolute inset-0 grid place-items-center bg-surface transition-opacity duration-300', loaded ? 'opacity-0' : 'opacity-100')}>
        <Spinner />
      </div>
    </FitFrame>
  )
}
