import { FitFrame } from './FitFrame'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Plug } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'
import type { ClientConfig, PageKey } from '@/features/visual-builder/types/config'
import { configMessage, previewUrl } from './livePreview'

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

  if (!src) {
    return (
      <EmptyState icon={Plug} title="Hosted app not connected" className="h-full"
        description="Set VITE_PREVIEW_URL to the URL of the hosted TringPlay web app. Studio will pass it this client’s configuration ID. Until then, use Canvas to edit visually." />
    )
  }
  return (
    <FitFrame width={width} className="relative overflow-hidden rounded-xl bg-surface shadow-pop">
      <iframe key={reloadKey} ref={ref} src={src} title="Live preview" onLoad={() => { setLoaded(true); send() }} className={cn('size-full border-0 bg-white transition-opacity duration-300', loaded ? 'opacity-100' : 'opacity-0')} />
      <div aria-hidden={loaded} className={cn('pointer-events-none absolute inset-0 grid place-items-center bg-surface transition-opacity duration-300', loaded ? 'opacity-0' : 'opacity-100')}>
        <div className="w-2/3 max-w-sm space-y-3"><div className="skeleton h-3 w-24" /><div className="skeleton h-32 w-full" /><div className="skeleton h-3 w-2/3" /><div className="skeleton h-3 w-1/2" /><p className="pt-1 text-center text-xs text-muted">Loading live preview…</p></div>
      </div>
    </FitFrame>
  )
}
