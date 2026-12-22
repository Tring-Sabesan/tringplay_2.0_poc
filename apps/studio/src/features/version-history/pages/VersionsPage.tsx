import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Code2, GitCompare, History, RotateCcw } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { Modal } from '@/components/common/Modal'
import { PageBody, SectionLabel } from '@/components/common/PageBody'
import { VersionStatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { confirmDialog } from '@/components/ui/confirm'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip } from '@/components/ui/tooltip'
import { clientService } from '@/features/clients/services/clientService'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { generateJson } from '@/features/configuration/generators/generateJson'
import { JsonBlock } from '@/features/configuration/components/JsonView'
import { flatten } from '@/features/configuration/utilities/path'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/stores/toastStore'
import { cn, fmtDateTime, timeAgo } from '@/lib/utils'
import { versionService, type VersionRecord } from '../services/versionService'

export const STATUS_STYLE = { published: 'bg-success-tint text-success', draft: 'bg-warning-tint text-warning', archived: 'bg-surface-3 text-muted' } as const

function Diff({ a, b }: { a: VersionRecord; b: VersionRecord }) {
  const rows = useMemo(() => {
    const fa = flatten(generateJson(a.config)), fb = flatten(generateJson(b.config))
    return [...new Set([...Object.keys(fa), ...Object.keys(fb)])].sort().flatMap((k) => {
      const x = JSON.stringify(fa[k]), y = JSON.stringify(fb[k])
      return x === y ? [] : [{ k, x: k in fa ? x : undefined, y: k in fb ? y : undefined }]
    })
  }, [a, b])
  if (!rows.length) return <p className="py-6 text-center text-sm text-muted">These versions are identical.</p>
  const removed = rows.filter((r) => r.x !== undefined).length, added = rows.filter((r) => r.y !== undefined).length
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-[13px] text-muted"><span>{rows.length} differences · v{a.number} → v{b.number}</span><Badge tone="danger">− {removed}</Badge><Badge tone="success">+ {added}</Badge></div>
      <div className="max-h-[55vh] space-y-1 overflow-auto font-mono text-[13px]">
        {rows.map((r) => (
          <div key={r.k} className="rounded-lg px-3 py-2 transition-colors hover:bg-surface-2">
            <div className="mb-1 text-xs text-faint">{r.k}</div>
            {r.x !== undefined && <div className="truncate rounded-md bg-danger-tint px-2.5 py-1 text-danger-fg">− {r.x}</div>}
            {r.y !== undefined && <div className={cn('truncate rounded-md bg-success-tint px-2.5 py-1 text-success', r.x !== undefined && 'mt-1')}>+ {r.y}</div>}
          </div>))}
      </div>
    </div>
  )
}

const Stat = ({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: 'success' | 'warning' }) => (
  <div className="min-w-0 rounded-xl bg-surface-2 px-5 py-4">
    <div className="text-xs font-medium text-muted">{label}</div>
    <div className={cn('mt-1 text-2xl font-semibold leading-8 tabular-nums tracking-[-0.02em]', tone === 'success' && 'text-success', tone === 'warning' && 'text-warning')}>{value}</div>
    {sub && <div className="mt-0.5 truncate text-[13px] text-faint">{sub}</div>}
  </div>
)

export default function VersionsPage() {
  const { clientId = '' } = useParams()
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const { data: versions = [], isLoading } = useQuery({ queryKey: ['versions', clientId], queryFn: () => versionService.list(clientId) })
  const [picked, setPicked] = useState<string[]>([])
  const [modal, setModal] = useState<{ kind: 'json'; v: VersionRecord } | { kind: 'diff'; a: VersionRecord; b: VersionRecord } | null>(null)

  const togglePick = (n: string) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n].slice(-2)))
  const rollback = async (v: VersionRecord) => {
    const dirty = (() => { const s = useBuilderStore.getState(); return !!s.config && JSON.stringify(s.config) !== s.savedSnapshot })()
    const ok = await confirmDialog({ title: `Roll back to v${v.number}?`, description: `Roll back to v${v.number}? A new version is created; nothing is deleted.${dirty ? '\n\nUnsaved changes will be discarded.' : ''}`, confirmLabel: 'Roll back' })
    if (!ok) return
    const client = await clientService.get(clientId); if (!client) return
    const rec = await versionService.rollback(client, v.number, user?.name ?? 'admin')
    useBuilderStore.getState().load(structuredClone(rec.config))
    await Promise.all(['client', 'clients', 'versions'].map((k) => qc.invalidateQueries({ queryKey: [k] })))
    toast(`Rolled back to v${v.number}. Version ${rec.number} has been created.`)
  }
  const [a, b] = picked.map((n) => versions.find((v) => v.number === n)).filter((v): v is VersionRecord => !!v).sort((x, y) => x.createdAt.localeCompare(y.createdAt))
  const live = versions.find((v) => v.status === 'published')
  const draft = versions.find((v) => v.status === 'draft')

  return (
    <PageBody wide title="Versions" description="Every save creates a version. Rollbacks create a new version and never delete history."
      actions={<Button variant="primary" disabled={picked.length !== 2} onClick={() => a && b && setModal({ kind: 'diff', a, b })}><GitCompare />Compare selected ({picked.length}/2)</Button>}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Published" tone="success" value={live ? `v${live.number}` : '—'} sub={live ? `${timeAgo(live.createdAt)} · ${live.updatedBy}` : 'Nothing live yet'} />
        <Stat label="Latest draft" tone="warning" value={draft ? `v${draft.number}` : '—'} sub={draft ? draft.description : 'No unpublished draft'} />
        <Stat label="Total versions" value={String(versions.length)} sub="Rollbacks add, never delete" />
      </div>

      {isLoading ? <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div> : versions.length === 0 ? (
        <EmptyState icon={History} title="No versions yet" description="Save your configuration to create the first version." />
      ) : (
        <section>
          <SectionLabel>All versions</SectionLabel>
          <ol className="max-w-3xl">{versions.map((v, i) => {
            const on = picked.includes(v.number)
            return (
              <li key={v.id} className="relative pb-3.5 pl-7 last:pb-0">
                {i < versions.length - 1 && <span className="absolute bottom-[-14px] left-[7px] top-[26px] w-0.5 bg-surface-3" />}
                <span className={cn('absolute left-[2px] top-[18px] size-3 rounded-full ring-4 ring-surface', v.status === 'published' ? 'bg-success' : v.status === 'draft' ? 'bg-brand' : 'bg-[#3A3A41]')} />
                <div className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors', on ? 'bg-brand-tint' : 'hover:bg-surface-2')}>
                  <button role="checkbox" aria-checked={on} aria-label={`Select v${v.number}`} onClick={() => togglePick(v.number)} className={cn('grid size-4 shrink-0 place-items-center rounded transition-colors', on ? 'bg-brand text-brand-fg' : 'bg-surface-3 hover:bg-[#2A2A30]')}>{on && <Check className="size-3" strokeWidth={3} />}</button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-semibold tabular-nums">v{v.number}</span>
                      <VersionStatusBadge status={v.status} />
                      {i === 0 && <Badge tone="brand">Latest</Badge>}
                      {v.status === 'published' && <Badge dot tone="success">Live</Badge>}
                    </div>
                    <p className="mt-0.5 truncate text-sm">{v.description}</p>
                    <p className="text-[13px] text-faint" title={fmtDateTime(v.createdAt)}>{v.updatedBy} · {timeAgo(v.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 gap-0.5">
                    <Tooltip content="View JSON"><Button variant="ghost" size="icon-sm" aria-label="View JSON" onClick={() => setModal({ kind: 'json', v })}><Code2 /></Button></Tooltip>
                    <Tooltip content={i === 0 ? 'Already the latest version' : 'Roll back to this version'}><span><Button variant="ghost" size="icon-sm" aria-label="Roll back to this version" disabled={i === 0} onClick={() => void rollback(v)}><RotateCcw /></Button></span></Tooltip>
                  </div>
                </div>
              </li>)
          })}</ol>
          <p className="mt-6 max-w-3xl rounded-[10px] bg-surface-2 px-4 py-3.5 text-[13px] text-muted">Rolling back creates a new version from an older one. Nothing is deleted, and nothing live changes until you publish.</p>
        </section>)}

      {modal?.kind === 'json' && <Modal size="lg" title={`Configuration v${modal.v.number}`} onClose={() => setModal(null)}><JsonBlock className="max-h-[60vh] rounded-xl bg-[#0D0D0F]" text={JSON.stringify(generateJson(modal.v.config), null, 2)} /></Modal>}
      {modal?.kind === 'diff' && <Modal size="lg" title="Compare versions" onClose={() => setModal(null)}><Diff a={modal.a} b={modal.b} /></Modal>}
    </PageBody>
  )
}
