import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, CheckCircle2, Eye, History, LayoutGrid, MonitorSmartphone, Paintbrush, Rows3, ToggleLeft, type LucideIcon } from 'lucide-react'
import { ClientAvatar, ClientStatusBadge, ConfigStateBadge, VersionStatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { PLATFORM_DEFS } from '@/features/configuration/schemas/platformSchema'
import { PROVIDERS } from '@/features/configuration/schemas/providerSchemas'
import { FEATURE_FIELDS } from '@/features/configuration/schemas/featureSchema'
import { platformValue } from '@/features/configuration/generators/generateJson'
import { LiveThumb } from '@/features/templates/components/TemplateCard'
import { versionService } from '@/features/version-history/services/versionService'
import { IssueList } from '../components/IssueList'
import { useIssues } from '../hooks/useIssues'
import { clientService } from '../services/clientService'

const Card = ({ title, action, className, children }: { title: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) => (
  <section className={cn('rounded-2xl bg-surface-2 p-5', className)}>
    <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-[15px] font-semibold">{title}</h2>{action}</div>
    {children}
  </section>
)
const More = ({ to, children }: { to: string; children: React.ReactNode }) => <Link to={to} className="text-[13px] text-faint transition-colors hover:text-fg">{children}</Link>

function Stat({ to, icon: Icon, label, value, total }: { to: string; icon: LucideIcon; label: string; value: number | string; total?: number }) {
  return (
    <Link to={to} className="group flex min-w-0 flex-col gap-1.5 rounded-xl bg-bg/50 p-3 transition-colors hover:bg-bg/80">
      <span className="flex items-center gap-1.5 text-xs text-muted"><Icon className="size-3.5 shrink-0 text-faint" /><span className="truncate">{label}</span><ArrowUpRight aria-hidden className="ml-auto size-3 shrink-0 text-faint opacity-0 transition-opacity group-hover:opacity-100" /></span>
      <span className="text-xl font-semibold leading-6 tabular-nums">{value}{total !== undefined && <span className="text-[13px] font-normal text-faint"> / {total}</span>}</span>
    </Link>
  )
}

const Row = ({ label, children, to }: { label: string; children: React.ReactNode; to?: string }) => (
  <div className="flex items-center gap-4 py-2.5 text-sm">
    <dt className="w-32 shrink-0 text-muted">{label}</dt><dd className="min-w-0 flex-1 truncate font-medium">{children}</dd>
    {to && <More to={to}>Edit</More>}
  </div>
)

export default function OverviewPage() {
  const { clientId = '' } = useParams()
  const { data: client } = useQuery({ queryKey: ['client', clientId], queryFn: () => clientService.get(clientId) })
  const { data: versions = [] } = useQuery({ queryKey: ['versions', clientId], queryFn: () => versionService.list(clientId) })
  const config = useBuilderStore((s) => s.config)
  const issues = useIssues()
  if (!client || !config) return <div className="space-y-6 p-10"><Skeleton className="h-56 w-full max-w-5xl" /><Skeleton className="h-32 w-full max-w-5xl" /></div>

  const label = (id: unknown) => PROVIDERS.find((p) => p.id === id)?.label ?? String(id)
  const flags = FEATURE_FIELDS.filter((f) => f.group === 'flags'), on = flags.filter((f) => config.settings[f.key] === true).length
  const platforms = PLATFORM_DEFS.filter((p) => platformValue(config, p.id, 'is_active') !== false)
  const errors = issues.filter((i) => i.severity === 'error').length
  const visibleSections = config.home.sections.filter((s) => s.visible).length
  const base = `/c/${clientId}`
  const environment = String(config.settings['common.environment'])

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1232px] animate-fade-in space-y-4 px-6 pb-16 pt-6 md:px-8">
        <section className="flex flex-wrap items-stretch gap-5 rounded-2xl p-5" style={{ background: `linear-gradient(120deg, color-mix(in srgb, ${client.color} 18%, var(--surface-2)), var(--surface-2) 60%)` }}>
          <div className="flex min-w-0 flex-[1_1_420px] flex-col items-start gap-3">
            <div className="flex items-center gap-3.5">
              <ClientAvatar size={56} name={client.name} color={client.color} logo={client.logo} className="rounded-2xl bg-bg/50 p-1" />
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-semibold leading-8 tracking-[-0.02em]">{client.name}</h1>
                <div className="mt-1.5 flex flex-wrap gap-1.5"><ClientStatusBadge status={client.status} /><ConfigStateBadge state={client.configState} version={client.version} /><Badge>{client.category}</Badge><Badge className="capitalize">{environment}</Badge></div>
              </div>
            </div>
            {client.description && <p className="max-w-md text-sm leading-[22px] text-muted">{client.description}</p>}
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="primary"><a href={`${base}/builder`} target="_blank" rel="noreferrer"><Eye />Open Visual Builder<ArrowUpRight aria-hidden /></a></Button>
              <Button asChild><Link to={`${base}/theme`}><Paintbrush />Theme & branding</Link></Button>
            </div>
            <div className="mt-auto grid w-full grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
              <Stat to={`${base}/features`} icon={ToggleLeft} label="Features on" value={on} total={flags.length} />
              <Stat to={`${base}/platforms`} icon={MonitorSmartphone} label="Platforms" value={platforms.length} total={PLATFORM_DEFS.length} />
              <Stat to={`${base}/builder`} icon={LayoutGrid} label="Home sections" value={visibleSections} />
              <Stat to={`${base}/versions`} icon={History} label="Versions" value={versions.length} />
            </div>
          </div>
          <div className="min-w-0 flex-[1_1_300px] md:max-w-[400px]">
            {visibleSections > 0
              ? <LiveThumb layout={config} className="shadow-pop" />
              : (
                <a href={`${base}/builder`} target="_blank" rel="noreferrer" className="flex aspect-[1280/800] flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-border-strong bg-bg/40 p-4 text-center transition-colors hover:bg-bg/70">
                  <Rows3 className="size-5 text-faint" />
                  <span className="text-sm font-medium">The home page is empty</span>
                  <span className="text-[13px] text-muted">Add components in the Visual Builder to see a preview here.</span>
                </a>
              )}
            {visibleSections > 0 && <p className="mt-2 text-xs text-faint">Draft home page, shown with sample content</p>}
          </div>
        </section>

        {issues.length > 0 ? (
          <Card title={errors ? `${errors} ${errors === 1 ? 'thing' : 'things'} to fix before publishing` : 'Ready to publish, with warnings'} action={<span className="text-[13px] text-faint">{issues.length} total</span>}>
            <IssueList issues={issues} />
          </Card>
        ) : (
          <div className="flex items-center gap-2.5 rounded-2xl bg-success-tint px-5 py-4 text-sm font-medium text-success"><CheckCircle2 className="size-4" />No issues. This configuration is ready to publish.</div>
        )}

        <div className="flex flex-wrap items-start gap-4">
          <Card title="Setup" className="min-w-0 flex-[3_1_380px]">
            <dl className="divide-y divide-border">
              <Row label="Media provider" to={`${base}/providers`}>{label(config.settings['common.media_provider'])}</Row>
              <Row label="Authentication" to={`${base}/providers`}>{label(config.settings['common.authentication_type'])}</Row>
              <Row label="Environment" to={`${base}/general`}><span className="capitalize">{environment}</span></Row>
              {client.website && <Row label="Website">{client.website}</Row>}
              {client.contactEmail && <Row label="Contact">{client.contactEmail}</Row>}
              <div className="flex items-center gap-4 py-2.5 text-sm"><dt className="w-32 shrink-0 text-muted">Platforms</dt><dd className="flex min-w-0 flex-1 flex-wrap gap-1.5">{platforms.map((p) => <Badge key={p.id}>{p.label}</Badge>)}</dd><More to={`${base}/platforms`}>Edit</More></div>
            </dl>
          </Card>
          <Card title="Recent versions" className="min-w-0 flex-[2_1_280px]" action={<More to={`${base}/versions`}>View all</More>}>
            <ul className="space-y-3">
              {versions.slice(0, 4).map((v) => (
                <li key={v.id} className="flex items-start gap-3">
                  <span className="w-10 shrink-0 text-sm font-semibold tabular-nums">v{v.number}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm">{v.description}</span><span className="block text-xs text-faint">{new Date(v.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })} · {v.updatedBy}</span></span>
                  <VersionStatusBadge status={v.status} />
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
