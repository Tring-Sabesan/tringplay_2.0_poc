import * as D from '@radix-ui/react-dialog'
import { useState } from 'react'
import { Eye, Monitor, Radio, Smartphone, Tablet, X } from 'lucide-react'
import { Segmented } from '@/components/ui/segmented'
import type { ClientConfig, PageKey } from '@/features/visual-builder/types/config'
import { ComposeFrame } from './ComposeFrame'
import { useContentClient } from '@/features/visual-builder/hooks/useContentClient'
import { LivePreviewFrame } from './LivePreviewFrame'
import { PREVIEW_BASE_URL } from './livePreview'

const PAGES = [
  { value: 'home', label: 'Home' },
  { value: 'details', label: 'Details' }
] as const
const DEVICES = [
  { value: 1280, icon: Monitor, tip: 'Desktop' },
  { value: 768, icon: Tablet, tip: 'Tablet' },
  { value: 390, icon: Smartphone, tip: 'Mobile' }
]

export function FullscreenPreview({ open, onOpenChange, config, initialPage = 'home' }: { open: boolean; onOpenChange: (o: boolean) => void; config: ClientConfig; initialPage?: PageKey }) {
  const [page, setPage] = useState<PageKey>(initialPage)
  const [device, setDevice] = useState(1280)
  // The page is drawn by the real components.
  const [mode, setMode] = useState<'preview' | 'live'>(PREVIEW_BASE_URL ? 'live' : 'preview')
  const content = useContentClient(config.id)
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Content aria-describedby={undefined} className="fixed inset-0 z-50 flex flex-col bg-bg outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
          <D.Title className="sr-only">Preview</D.Title>
          <div className="flex h-14 shrink-0 items-center gap-3 px-4 text-fg">
            <span className="text-[15px] font-semibold">Preview</span>
            <Segmented value={page} onChange={setPage} items={PAGES.map((p) => ({ ...p }))} />
            <div className="ml-auto flex items-center gap-2">
              <Segmented
                value={mode}
                onChange={setMode}
                items={[
                  { value: 'preview', label: 'Preview', icon: Eye },
                  { value: 'live', label: 'Live app', icon: Radio }
                ]}
              />
              <Segmented value={device} onChange={setDevice} items={DEVICES.map((d) => ({ ...d }))} />
              <D.Close aria-label="Close preview" className="ml-2 rounded-md p-1.5 text-muted transition-colors duration-150 hover:bg-surface-3 hover:text-fg">
                <X className="size-4" strokeWidth={1.75} />
              </D.Close>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-6">
            {open &&
              (mode === 'preview' ? (
                <div className="h-full">
                  <ComposeFrame config={config} page={page} width={device} selection={null} content={content} reloadKey={0} />
                </div>
              ) : (
                <div className="h-full">
                  <LivePreviewFrame config={config} page={page} width={device} reloadKey={0} />
                </div>
              ))}
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  )
}
