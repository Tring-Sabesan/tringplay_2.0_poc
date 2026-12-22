import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Copy, Eye, LayoutTemplate, MoreHorizontal, Pencil, Plus, Search, Send, Trash2 } from 'lucide-react'
import { CATEGORIES, type Category } from '@/constants/catalog'
import { Modal } from '@/components/common/Modal'
import { PageBody } from '@/components/common/PageBody'
import { Button } from '@/components/ui/button'
import { confirmDialog } from '@/components/ui/confirm'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { EmptyState } from '@/components/ui/empty-state'
import { Field, Input, SearchInput, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { clientService } from '@/features/clients/services/clientService'
import { configService } from '@/features/visual-builder/services/configService'
import { buildInitialConfig, normalizeConfig, templateSections } from '@/features/visual-builder/data/defaultConfig'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { versionService } from '@/features/version-history/services/versionService'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/stores/toastStore'
import { TEMPLATES } from '../data/templates'
import { useTemplateStore } from '../store/templateStore'
import type { Template } from '../types'
import { TemplateCard, TemplatePreview } from '../components/TemplateCard'

const csv = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean)

function TemplateForm({ initial, onSave }: { initial: Template; onSave: (t: Template) => void }) {
  const [t, setT] = useState(initial)
  const [sections, setSections] = useState(initial.sections.join(', '))
  const [features, setFeatures] = useState(initial.features.join(', '))
  const ok = t.name.trim().length > 1 && csv(sections).length > 0
  return (
    <form id="template-form" className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (ok) onSave({ ...t, id: t.id || `custom-${Date.now()}`, sections: csv(sections), features: csv(features) }) }}>
      <Field label="Name" required><Input value={t.name} onChange={(e) => setT({ ...t, name: e.target.value })} /></Field>
      <Field label="Category"><Select label="Category" value={t.category} options={CATEGORIES} onChange={(v) => setT({ ...t, category: v as Category })} /></Field>
      <Field label="Description"><Textarea rows={2} value={t.description} onChange={(e) => setT({ ...t, description: e.target.value })} /></Field>
      <Field label="Sections" hint="Comma-separated, top to bottom"><Input value={sections} onChange={(e) => setSections(e.target.value)} /></Field>
      <Field label="Supported features" hint="Comma-separated"><Input value={features} onChange={(e) => setFeatures(e.target.value)} /></Field>
      <label className="flex items-center gap-3 text-[13px] font-medium">Accent<input type="color" value={t.accent} onChange={(e) => setT({ ...t, accent: e.target.value })} className="size-8" /></label>
      <div className="flex justify-end pt-2"><Button type="submit" variant="primary" disabled={!ok}>Save template</Button></div>
    </form>
  )
}

export default function TemplatesPage() {
  const qc = useQueryClient()
  const custom = useTemplateStore((s) => s.custom)
  const { upsert, remove, duplicate } = useTemplateStore.getState()
  const user = useAuthStore((s) => s.user)
  const { data: clients = [] } = useQuery({ queryKey: ['clients'], queryFn: clientService.list })
  const [cat, setCat] = useState('All'); const [q, setQ] = useState('')
  const [modal, setModal] = useState<{ kind: 'preview' | 'edit' | 'assign'; t: Template } | null>(null)
  const navigate = useNavigate()
  const [target, setTarget] = useState('')
  const builtin = new Set(TEMPLATES.map((t) => t.id))
  const list = useTemplateStore.getState().all().filter((t) => (cat === 'All' || t.category === cat) && `${t.name} ${t.description}`.toLowerCase().includes(q.toLowerCase()))
  void custom

  const assign = async (t: Template) => {
    const client = clients.find((c) => c.id === target)
    if (!client) return
    const saved = await configService.get(client.id)
    const base = saved ? normalizeConfig(client, saved) : buildInitialConfig(client)
    // The client receives its own copy of the sections: later template edits never touch the client.
    // A sample-client template brings its theme, header and details layout and leaves the page's components alone; others replace the Home sections.
    const fresh = buildInitialConfig({ ...client, templateId: t.id })
    const next = t.layout
      ? { ...base, theme: fresh.theme, header: fresh.header, home: fresh.home, footer: fresh.footer, details: fresh.details }
      : t.seed
      ? { ...base, theme: fresh.theme, header: fresh.header, details: { ...base.details, layout: fresh.details.layout } }
      : { ...base, home: { sections: templateSections([...t.sections], client.name) } }
    const rec = await versionService.save({ ...client }, next, `Applied template “${t.name}”`, user?.name ?? 'admin')
    await clientService.update(client.id, { templateId: t.id })
    if (useBuilderStore.getState().clientId === client.id) useBuilderStore.getState().load(next)
    await Promise.all(['clients', 'client', 'versions'].map((k) => qc.invalidateQueries({ queryKey: [k] })))
    toast(`“${t.name}” applied to ${client.name}. Version ${rec.number} created.`)
    setModal(null)
  }

  const onDelete = async (t: Template) => {
    if (await confirmDialog({ title: `Delete “${t.name}”?`, description: 'Clients keep their copies.', confirmLabel: 'Delete', destructive: true })) remove(t.id)
  }

  return (
    <PageBody wide title="Templates" description="Starting points for a client’s pages, theme and features. Clients get a copy, so edits never change the original."
      actions={<Button variant="primary" onClick={() => navigate('/templates/builder/new')}><Plus />New template</Button>}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <SearchInput className="w-full max-w-[320px] flex-1" icon={<Search />} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search templates" aria-label="Search templates" />
        <div role="tablist" aria-label="Category" className="flex flex-wrap gap-1.5">
          {['All', ...CATEGORIES.filter((c) => useTemplateStore.getState().all().some((t) => t.category === c))].map((c) => <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={cn('h-[30px] rounded-full px-3 text-[13px] font-medium transition-colors', cat === c ? 'bg-[#2A2A30] text-fg' : 'text-muted hover:bg-surface-2 hover:text-fg')}>{c}</button>)}
        </div>
      </div>
      {list.length === 0 && <EmptyState icon={LayoutTemplate} title="No templates found" description="Try a different search or category." />}
      <div className="-mx-2 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-x-3 gap-y-4">
        {list.map((t) => (
          <div key={t.id} className="group/tpl relative">
            <TemplateCard t={t} onPreview={() => setModal({ kind: 'preview', t })} />
            <div className="absolute right-4 top-4 opacity-0 transition-opacity focus-within:opacity-100 group-hover/tpl:opacity-100 [@media(hover:none)]:opacity-100">
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button size="icon-sm" variant="secondary" aria-label={`Actions for ${t.name}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onSelect={() => setModal({ kind: 'preview', t })}><Eye />Preview</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => { setTarget(clients[0]?.id ?? ''); setModal({ kind: 'assign', t }) }}><Send />Assign to client</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => { duplicate(t.id); toast('Template duplicated', 'info') }}><Copy />Duplicate</DropdownMenuItem>
                  {!builtin.has(t.id) && <>
                    <DropdownMenuItem onSelect={() => (t.layout ? navigate(`/templates/builder/${t.id}`) : setModal({ kind: 'edit', t }))}><Pencil />Edit</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem danger onSelect={() => void onDelete(t)}><Trash2 />Delete</DropdownMenuItem>
                  </>}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>))}
      </div>
      {modal?.kind === 'preview' && <Modal title={modal.t.name} size="xl" onClose={() => setModal(null)} footer={<><Button onClick={() => setModal(null)}>Close</Button><Button variant="primary" onClick={() => { setTarget(clients[0]?.id ?? ''); setModal({ kind: 'assign', t: modal.t }) }}><Send />Assign to client</Button></>}><TemplatePreview t={modal.t} /></Modal>}
      {modal?.kind === 'edit' && <Modal title="Edit template" onClose={() => setModal(null)}><TemplateForm initial={modal.t} onSave={(t) => { upsert(t); setModal(null); toast('Template saved') }} /></Modal>}
      {modal?.kind === 'assign' && (
        <Modal title={`Assign “${modal.t.name}”`} size="sm" description="Replaces the client’s Home sections with a copy of this template and saves a new draft version. A component-built template replaces the whole look and page. A sample-client template only sets the theme, header and details layout and keeps the page’s components. Settings are kept." onClose={() => setModal(null)}
          footer={<><Button onClick={() => setModal(null)}>Cancel</Button><Button variant="primary" disabled={!target} onClick={() => void assign(modal.t)}>Assign template</Button></>}>
          <Field label="Client"><Select label="Client" value={target} onChange={setTarget} options={clients.map((c) => ({ value: c.id, label: c.name }))} /></Field>
        </Modal>)}
    </PageBody>
  )
}
