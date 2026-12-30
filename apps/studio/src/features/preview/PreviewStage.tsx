import { useState } from 'react'
import { Eye, Maximize2, Monitor, RefreshCw, Smartphone, Tablet, Radio } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/ui/segmented'
import { Tooltip } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { ClientConfig, PageKey, Selection } from '@/features/visual-builder/types/config'
import { FullscreenPreview } from './FullscreenPreview'
import { LivePreviewFrame } from './LivePreviewFrame'
import { ComposeFrame } from './ComposeFrame'
import { PREVIEW_BASE_URL } from './livePreview'

const PAGES = [
  { value: 'home', label: 'Home' },
  { value: 'details', label: 'Details' }
] as const
const DEVICES = [
  { value: 1100, icon: Monitor, tip: 'Desktop' },
  { value: 768, icon: Tablet, tip: 'Tablet' },
  { value: 390, icon: Smartphone, tip: 'Mobile' }
]
const PREVIEW_MODE = {
  value: 'preview',
  label: 'Preview',
  icon: Eye,
  tip: 'Your page drawn by the real TringPlay components'
} as const
const MODES = [
  PREVIEW_MODE,
  {
    value: 'live',
    label: 'Live app',
    icon: Radio,
    tip: PREVIEW_BASE_URL ? 'Hosted TringPlay app' : 'The client’s original home page (without your draft edits)'
  }
] as const

interface Props {
  config: ClientConfig
  page: PageKey
  onPageChange: (p: PageKey) => void
  /** Selection wiring turns the canvas into an editor. Omit for a read-only preview. */
  selection?: Selection
  onSelect?: (s: Selection) => void
  onEditText?: (s: Selection, v: string) => void
  /** The sample client whose posters, titles and sections fill the Preview (the client's chosen template; app-config otherwise). */
  templateClientId?: string
  className?: string
  leading?: React.ReactNode
  trailing?: React.ReactNode
}

/** Preview workspace: toolbar (page / mode / viewport / refresh / fullscreen) over a dotted stage. */
export function PreviewStage({ config, page, onPageChange, selection, onSelect, templateClientId, className, leading, trailing }: Props) {
  const [device, setDevice] = useState(1100)
  type Mode = 'preview' | 'live'
  const [mode, setMode] = useState<Mode>('preview')
  const [full, setFull] = useState(false)
  const [reload, setReload] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  const refresh = () => {
    setReload((n) => n + 1)
    setRefreshing(true)
    setTimeout(() => setRefreshing(false), 500)
  }
  const body = (isFull: boolean) =>
    mode === 'preview' ? (
      <ComposeFrame config={config} page={page} width={device} selection={selection ?? null} onSelect={isFull ? undefined : onSelect} content={templateClientId ?? 'app-config'} reloadKey={reload} />
    ) : (
      <LivePreviewFrame config={config} page={page} width={device} reloadKey={reload} />
    )

  return (
    <div className={cn('flex min-w-0 flex-1 flex-col', className)}>
      <div className="flex min-h-12 shrink-0 items-start gap-2 px-2 py-1.5">
        {leading && <div className="flex h-9 shrink-0 items-center">{leading}</div>}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
          <Segmented ariaLabel="Page" value={page} onChange={onPageChange} items={PAGES.map((p) => ({ ...p }))} />
          <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
            <Segmented ariaLabel="Preview mode" value={mode} onChange={setMode} items={MODES.map((m) => ({ ...m }))} />
            <Segmented ariaLabel="Viewport" value={device} onChange={setDevice} items={DEVICES.map((d) => ({ ...d }))} />
            <span className="font-mono text-xs whitespace-nowrap text-muted tabular-nums">{device} px</span>
            <Tooltip content="Refresh preview">
              <Button variant="ghost" size="icon-sm" aria-label="Refresh preview" onClick={refresh}>
                <RefreshCw className={cn(refreshing && 'animate-spin')} />
              </Button>
            </Tooltip>
            <Tooltip content="Full-screen preview">
              <Button variant="ghost" size="icon-sm" aria-label="Full-screen preview" onClick={() => setFull(true)}>
                <Maximize2 />
              </Button>
            </Tooltip>
          </div>
        </div>
        {trailing && <div className="flex h-9 shrink-0 items-center">{trailing}</div>}
      </div>
      <div className="bg-bg min-h-0 flex-1 overflow-auto px-4 pt-2 pb-4">
        <div key={mode} className="animate-fade-in h-full">
          {body(false)}
        </div>
      </div>

      <FullscreenPreview open={full} onOpenChange={setFull} config={config} initialPage={page} />
    </div>
  )
}
