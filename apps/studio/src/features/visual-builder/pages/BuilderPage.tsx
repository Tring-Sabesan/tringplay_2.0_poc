import { useCallback, useEffect, useState } from 'react'
import { Braces, ChevronLeft, ChevronRight, PanelLeft } from 'lucide-react'
import { useContentClient } from '../hooks/useContentClient'
import { PreviewStage } from '@/features/preview/PreviewStage'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useResizable } from '../hooks/useResizable'
import { useBuilderStore } from '../store/builderStore'
import { LeftPanel } from '../panels/LeftPanel'
import { RightPanel } from '../panels/RightPanel'
import { JsonDialog } from '../components/JsonDialog'
import type { Selection } from '../types/config'

function Handle({ onMouseDown, dragging }: { onMouseDown: (e: React.MouseEvent) => void; dragging: boolean }) {
  return (
    <div onMouseDown={onMouseDown} role="separator" aria-orientation="vertical" className="group relative z-10 flex w-2 shrink-0 cursor-col-resize justify-center">
      <span className={cn('h-full w-0.5 rounded-full transition-colors duration-150 group-hover:bg-brand/40', dragging && 'bg-brand/60')} />
    </div>
  )
}

export default function BuilderPage() {
  const config = useBuilderStore((s) => s.config)
  const page = useBuilderStore((s) => s.page)
  const selection = useBuilderStore((s) => s.selection)
  const { setPage, select, patchSection, patchHeader, patchNav } = useBuilderStore.getState()
  const templateClientId = useContentClient(config?.id)
  const [showLeft, setShowLeft] = useState(true)
  const [showRight, setShowRight] = useState(true)
  const [jsonOpen, setJsonOpen] = useState(false)
  // Small screens start with the side panels tucked away so the canvas keeps its room.
  useEffect(() => {
    const fit = () => {
      setShowRight(window.innerWidth >= 1280)
      setShowLeft(window.innerWidth >= 1024)
    }
    fit()
    let w = window.innerWidth
    const h = () => {
      const n = window.innerWidth
      if (w >= 1280 !== n >= 1280 || w >= 1024 !== n >= 1024) fit()
      w = n
    }
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  const left = useResizable(256, 200, 380, 'left')
  const right = useResizable(312, 260, 460, 'right')

  const editText = useCallback(
    (s: Selection, v: string) => {
      if (s?.kind === 'section') patchSection(s.id, { title: v })
      else if (s?.kind === 'nav') patchNav(s.id, { label: v })
      else if (s?.kind === 'header') patchHeader({ logoText: v })
    },
    [patchSection, patchNav, patchHeader]
  )
  if (!config) return null

  const panelStyle = (open: boolean, w: number, dragging: boolean) => ({ width: open ? w : 0, transition: dragging ? 'none' : 'width 240ms cubic-bezier(.2,.8,.2,1)' })
  return (
    <div className="flex h-full min-h-0 p-2">
      <aside aria-label="Layers" className="shrink-0 overflow-hidden rounded-xl bg-surface-2" style={panelStyle(showLeft, left.width, left.dragging)}>
        <div className="h-full overflow-y-auto" style={{ width: left.width }}>
          <LeftPanel />
        </div>
      </aside>
      {showLeft && <Handle onMouseDown={left.onMouseDown} dragging={left.dragging} />}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-bg">
        <PreviewStage
          templateClientId={templateClientId}
          leading={
            <Tooltip content={showLeft ? 'Hide layers' : 'Show layers'}>
              <Button variant="ghost" size="icon-sm" aria-label="Toggle layers panel" onClick={() => setShowLeft((v) => !v)}>
                <PanelLeft className={cn(showLeft && 'text-brand')} />
              </Button>
            </Tooltip>
          }
          trailing={
            <div className="flex items-center gap-0.5">
              <Tooltip content="View, copy or paste JSON">
                <Button variant="ghost" size="icon-sm" aria-label="JSON" onClick={() => setJsonOpen(true)}>
                  <Braces />
                </Button>
              </Tooltip>
              <Tooltip content={showRight ? 'Hide properties' : 'Show properties'}>
                <Button variant="ghost" size="icon-sm" aria-label="Toggle properties panel" onClick={() => setShowRight((v) => !v)}>
                  {showRight ? <ChevronRight /> : <ChevronLeft className="text-brand" />}
                </Button>
              </Tooltip>
            </div>
          }
          config={config}
          page={page}
          onPageChange={setPage}
          selection={selection}
          onSelect={select}
          onEditText={editText}
        />
      </div>

      <JsonDialog open={jsonOpen} onOpenChange={setJsonOpen} />
      {showRight && <Handle onMouseDown={right.onMouseDown} dragging={right.dragging} />}
      <aside aria-label="Properties" className="shrink-0 overflow-hidden rounded-xl bg-surface-2" style={panelStyle(showRight, right.width, right.dragging)}>
        <div className="h-full overflow-y-auto" style={{ width: right.width }}>
          <RightPanel />
        </div>
      </aside>
    </div>
  )
}
