import { useCallback, useEffect, useRef, useState } from 'react'
import { useBlocker, useNavigate, useParams } from 'react-router-dom'
import { Redo2, Save, Undo2 } from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/ui/button'
import { confirmDialog } from '@/components/ui/confirm'
import { Field, Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { CATEGORIES, type Category } from '@/constants/catalog'
import type { Client } from '@/features/clients/types/client'
import { componentDef } from '@/features/visual-builder/data/components'
import { buildInitialConfig } from '@/features/visual-builder/data/defaultConfig'
import BuilderPage from '@/features/visual-builder/pages/BuilderPage'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { toast } from '@/stores/toastStore'
import { useTemplateStore } from '../store/templateStore'

/** A stand-in client so the builder has a full configuration to edit; only the layout parts are saved. */
const draftClient = (id: string): Client => ({
  id, name: 'Your brand', logo: null, description: '', website: '', contactEmail: '', platforms: ['Web'], category: 'Entertainment',
  mediaProvider: 'jwplayer', authProvider: 'inplayer', extraProviders: [], templateId: null,
  status: 'active', version: '1.0', configState: 'draft', updatedAt: '', color: '#6d5efc',
})

export default function TemplateBuilderPage() {
  const { templateId = 'new' } = useParams()
  const navigate = useNavigate()
  const existing = useTemplateStore((s) => s.custom.find((t) => t.id === templateId))
  const [name, setName] = useState(existing?.name ?? '')
  const [category, setCategory] = useState<Category>(existing?.category ?? 'Entertainment')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [asking, setAsking] = useState(false)
  const draftId = `tpl:${templateId}`
  const config = useBuilderStore((s) => s.config)
  const changed = useBuilderStore((s) => !!s.config && JSON.stringify(s.config) !== s.savedSnapshot)
  const canUndo = useBuilderStore((s) => s.past.length > 0)
  const canRedo = useBuilderStore((s) => s.future.length > 0)

  // The builder store is shared with client editing: borrow it, and hand back the client's draft on leaving.
  useEffect(() => {
    const previous = useBuilderStore.getState()
    const layout = useTemplateStore.getState().custom.find((t) => t.id === templateId)?.layout
    previous.load({ ...buildInitialConfig(draftClient(draftId)), ...structuredClone(layout) })
    return () => useBuilderStore.setState(previous, true)
  }, [templateId, draftId])

  const guard = useRef(false)
  guard.current = changed
  const saved = useRef(false)
  const blocker = useBlocker(useCallback(() => guard.current && !saved.current, []))
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    void confirmDialog({ title: 'Leave without saving?', description: 'Your changes to this template will be lost.', confirmLabel: 'Leave', destructive: true })
      .then((ok) => (ok ? blocker.proceed() : blocker.reset()))
  }, [blocker])

  if (!config || config.id !== draftId) return null
  const blocks = config.home.sections.filter((s) => s.kind === 'block')
  const askName = () => (blocks.length === 0 ? toast('Add at least one component from the left panel, then save', 'error') : setAsking(true))

  const save = () => {
    if (name.trim().length < 2) return
    const { theme, header, home, footer, details } = config
    useTemplateStore.getState().upsert({
      id: existing?.id ?? `custom-${Date.now()}`,
      name: name.trim(), category, description: description.trim(),
      sections: blocks.map((b) => b.title || componentDef(b.component).label),
      features: existing?.features ?? [],
      accent: theme.primary,
      layout: { theme, header, home, footer, details },
    })
    saved.current = true
    toast('Template saved')
    navigate('/templates')
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-end gap-2 px-3 pt-3">
        <span className="mr-auto truncate px-1 text-sm font-semibold">{existing?.name ?? 'New template'}</span>
        <Button variant="ghost" size="icon" aria-label="Undo" disabled={!canUndo} onClick={() => useBuilderStore.getState().undo()} className="disabled:bg-transparent"><Undo2 /></Button>
        <Button variant="ghost" size="icon" aria-label="Redo" disabled={!canRedo} onClick={() => useBuilderStore.getState().redo()} className="disabled:bg-transparent"><Redo2 /></Button>
        <Button variant="primary" onClick={askName}><Save />Save template</Button>
      </div>
      {asking && (
        <Modal title="Save template" size="sm" onClose={() => setAsking(false)}
          footer={<><Button onClick={() => setAsking(false)}>Cancel</Button><Button type="submit" form="save-template" variant="primary" disabled={name.trim().length < 2}>Save</Button></>}>
          <form id="save-template" className="space-y-4" onSubmit={(e) => { e.preventDefault(); save() }}>
            <Field label="Template name" required><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Category"><Select label="Category" value={category} options={CATEGORIES} onChange={(v) => setCategory(v as Category)} /></Field>
            <Field label="Description" hint="Optional"><Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
          </form>
        </Modal>
      )}
      <div className="min-h-0 flex-1"><BuilderPage /></div>
    </div>
  )
}
