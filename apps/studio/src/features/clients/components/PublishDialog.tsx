import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { toast } from '@/stores/toastStore'
import { useAuthStore } from '@/stores/authStore'
import { validateConfig } from '@/features/configuration/validators/validate'
import { versionService } from '@/features/version-history/services/versionService'
import type { Client } from '../types/client'
import { IssueList } from './IssueList'

export function PublishDialog({ client, onClose }: { client: Client; onClose: () => void }) {
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const { data: versions = [] } = useQuery({ queryKey: ['versions', client.id], queryFn: () => versionService.list(client.id) })
  const [picked, setPicked] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const target = versions.find((v) => v.number === (picked ?? versions[0]?.number))
  const issues = useMemo(() => (target ? validateConfig(target.config) : []), [target])
  const blocked = issues.some((i) => i.severity === 'error')

  const publish = async () => {
    if (!target) return
    setBusy(true)
    try {
      await versionService.publish(client, target.number, user?.name ?? 'admin')
      toast(`Version ${target.number} is now published.`)
      onClose()
      void Promise.all(['client', 'clients', 'versions', 'publishes'].map((k) => qc.invalidateQueries({ queryKey: [k] })))
    } catch (e) { toast(e instanceof Error ? e.message : 'Publish failed', 'error'); setBusy(false) }
  }
  return (
    <Modal title="Publish configuration" description="Publishing makes this version available to live OTT apps. Drafts never go live automatically." onClose={onClose}
      footer={<><Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={publish} loading={busy} disabled={blocked || !target || target.status === 'published'}>{blocked ? 'Fix errors to publish' : target?.status === 'published' ? 'Already published' : 'Publish'}</Button></>}>
      <div className="space-y-5">
        <Field label="Version to publish">
          <Select label="Version to publish" value={target?.number ?? ''} onChange={setPicked} options={versions.map((v) => ({ value: v.number, label: `v${v.number} · ${v.description}`, hint: v.status }))} />
        </Field>
        <div><h3 className="mb-2 text-[15px] font-semibold leading-[22px]">Validation of v{target?.number}</h3><IssueList issues={issues} className="max-h-56" /></div>
      </div>
    </Modal>
  )
}
