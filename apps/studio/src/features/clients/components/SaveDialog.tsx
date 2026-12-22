import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { AlertTriangle } from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/input'
import { toast } from '@/stores/toastStore'
import { useAuthStore } from '@/stores/authStore'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { versionService } from '@/features/version-history/services/versionService'
import type { Client } from '../types/client'
import { useIssues } from '../hooks/useIssues'
import { IssueList } from './IssueList'

export function SaveDialog({ client, onClose }: { client: Client; onClose: () => void }) {
  const qc = useQueryClient()
  const issues = useIssues()
  const user = useAuthStore((s) => s.user)
  const [desc, setDesc] = useState('Configuration update')
  const [busy, setBusy] = useState(false)
  const errors = issues.filter((i) => i.severity === 'error').length

  const save = async () => {
    const config = useBuilderStore.getState().config
    if (!config) return
    setBusy(true)
    try {
      const rec = await versionService.save(client, config, desc.trim() || 'Configuration update', user?.name ?? 'admin')
      useBuilderStore.getState().markSaved()
      toast(`Configuration saved successfully. Version ${rec.number} has been created.`)
      onClose()
      void Promise.all([qc.invalidateQueries({ queryKey: ['client', client.id] }), qc.invalidateQueries({ queryKey: ['clients'] }), qc.invalidateQueries({ queryKey: ['versions', client.id] })])
    } catch (e) { toast(e instanceof Error ? e.message : 'Save failed', 'error'); setBusy(false) }
  }
  return (
    <Modal title="Save configuration" description="Creates a new draft version. Nothing goes live until you publish." onClose={onClose}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save} loading={busy}>Save new version</Button></>}>
      <div className="space-y-5">
        <Field label="Version description"><Input autoFocus value={desc} onChange={(e) => setDesc(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !busy && void save()} /></Field>
        <div>
          <div className="mb-2 flex items-baseline justify-between"><h3 className="text-[15px] font-semibold leading-[22px]">Validation</h3><span className="text-[13px] text-faint">{errors} errors · {issues.length - errors} warnings</span></div>
          <IssueList issues={issues} className="max-h-56" />
        </div>
        {errors > 0 && <p className="flex items-start gap-2 rounded-lg bg-warning-tint px-3 py-2.5 text-[13px] text-warning"><AlertTriangle className="mt-0.5 size-4 shrink-0" />Errors don’t block saving a draft, but they must be fixed before publishing.</p>}
      </div>
    </Modal>
  )
}
