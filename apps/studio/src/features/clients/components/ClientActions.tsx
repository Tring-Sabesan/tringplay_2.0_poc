import { useCallback, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AlertCircle, Eye, Redo2, Rocket, Save, Undo2 } from 'lucide-react'
import { ConfigStateBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Tooltip } from '@/components/ui/tooltip'
import { FullscreenPreview } from '@/features/preview/FullscreenPreview'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { clientService } from '../services/clientService'
import { useIssues } from '../hooks/useIssues'
import { SaveDialog } from './SaveDialog'
import { PublishDialog } from './PublishDialog'

/** The top bar's client controls. Issues show only where there is no sidebar to show them (the builder). */
export function ClientActions({ clientId, showIssues }: { clientId: string; showIssues?: boolean }) {
  const { data: client } = useQuery({ queryKey: ['client', clientId], queryFn: () => clientService.get(clientId) })
  const config = useBuilderStore((s) => (s.clientId === clientId ? s.config : null))
  const dirty = useBuilderStore((s) => !!s.config && JSON.stringify(s.config) !== s.savedSnapshot)
  const canUndo = useBuilderStore((s) => s.past.length > 0)
  const canRedo = useBuilderStore((s) => s.future.length > 0)
  const issues = useIssues()
  const [dialog, setDialog] = useState<'save' | 'publish' | 'preview' | null>(null)

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (!(e.metaKey || e.ctrlKey) || t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return
      const st = useBuilderStore.getState()
      if (e.key === 'z') { e.preventDefault(); if (e.shiftKey) st.redo(); else st.undo() }
      if (e.key === 's') { e.preventDefault(); setDialog('save') }
    }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [])
  const undo = useCallback(() => useBuilderStore.getState().undo(), [])
  const redo = useCallback(() => useBuilderStore.getState().redo(), [])
  if (!client) return null
  const errors = issues.filter((i) => i.severity === 'error').length

  return (
    <div className="flex shrink-0 items-center gap-2 whitespace-nowrap xl:gap-3.5">
      <ConfigStateBadge state={client.configState} version={client.version} />
      {showIssues && errors > 0 && <span className="hidden items-center gap-1.5 text-[13px] text-danger-fg lg:flex"><AlertCircle className="size-3.5" />{errors} {errors === 1 ? 'issue' : 'issues'}</span>}
      {(canUndo || canRedo) && (
        <div className="flex items-center gap-0.5">
          <Tooltip content={<>Undo <Kbd>⌘Z</Kbd></>}><Button variant="ghost" size="icon" aria-label="Undo" disabled={!canUndo} onClick={undo} className="disabled:bg-transparent"><Undo2 /></Button></Tooltip>
          <Tooltip content={<>Redo <Kbd>⇧⌘Z</Kbd></>}><Button variant="ghost" size="icon" aria-label="Redo" disabled={!canRedo} onClick={redo} className="disabled:bg-transparent"><Redo2 /></Button></Tooltip>
        </div>
      )}
      <div className="flex items-center gap-2">
        <Button onClick={() => setDialog('preview')} disabled={!config}><Eye />Preview</Button>
        {dirty && <Button onClick={() => setDialog('save')}><Save />Save</Button>}
        <Tooltip content={dirty ? 'Save your changes first' : client.configState === 'published' ? 'Already published' : undefined}>
          <span><Button variant="primary" onClick={() => setDialog('publish')} disabled={dirty || client.configState === 'published'}><Rocket />Publish</Button></span>
        </Tooltip>
      </div>
      {dialog === 'save' && <SaveDialog client={client} onClose={() => setDialog(null)} />}
      {dialog === 'publish' && <PublishDialog client={client} onClose={() => setDialog(null)} />}
      {config && <FullscreenPreview open={dialog === 'preview'} onOpenChange={(o) => !o && setDialog(null)} config={config} />}
    </div>
  )
}
