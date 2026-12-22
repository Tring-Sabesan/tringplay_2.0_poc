import { useQuery } from '@tanstack/react-query'
import { Rocket } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { PageBody } from '@/components/common/PageBody'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { cn, fmtDateTime, timeAgo } from '@/lib/utils'
import { versionService } from '../services/versionService'

export default function PublishHistoryPage() {
  const { clientId = '' } = useParams()
  const { data = [], isLoading } = useQuery({ queryKey: ['publishes', clientId], queryFn: () => versionService.publishes(clientId) })
  const { data: versions = [] } = useQuery({ queryKey: ['versions', clientId], queryFn: () => versionService.list(clientId) })
  const desc = (n: string) => versions.find((v) => v.number === n)?.description
  return (
    <PageBody title="Publishing" description="Each publish makes a version available to live apps. Apps fetch the newest published configuration the next time they launch.">
      {isLoading ? <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div> : data.length === 0 ? (
        <EmptyState icon={Rocket} title="Nothing published yet" description="Save a version, then press Publish." />
      ) : (
        <section>
          <h2 className="mb-3 text-lg font-semibold leading-[26px] tracking-[-0.01em]">Recent publishes</h2>
          <ol className="-mx-3 max-w-3xl">{data.map((p, i) => (
            <li key={p.id} className="flex items-start gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-surface-2">
              <span className={cn('mt-0.5 grid size-8 shrink-0 place-items-center rounded-full', i === 0 ? 'bg-success-tint text-success' : 'bg-surface-3 text-faint')}><Rocket className="size-4" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><span className="text-sm font-medium">Version {p.version} published</span>{i === 0 && <Badge dot tone="success">Current</Badge>}</div>
                <div className="text-xs text-faint" title={fmtDateTime(p.at)}>{timeAgo(p.at)} · by {p.by}</div>
                {desc(p.version) && <p className="mt-1 text-[13px] leading-5 text-muted">{desc(p.version)}</p>}
              </div>
            </li>))}</ol>
        </section>)}
    </PageBody>
  )
}
