import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts'
import { Plus, LayoutTemplate, Eye, Users, Rocket, Pencil, ChevronRight } from 'lucide-react'
import { providerLabel } from '@/features/clients/types/labels'
import { clientService } from '@/features/clients/services/clientService'
import { useTemplateStore } from '@/features/templates/store/templateStore'
import { PageBody, Panel, SectionLabel } from '@/components/common/PageBody'
import { ClientAvatar, ConfigStateBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { timeAgo } from '@/lib/utils'

export default function DashboardPage() {
  const { data: clients, isLoading } = useQuery({ queryKey: ['clients'], queryFn: clientService.list })
  const actions = [
    { to: '/clients/new', label: 'Onboard client', icon: Plus, primary: true },
    { to: '/templates', label: 'Create template', icon: LayoutTemplate },
    { to: '/builder', label: 'Open builder', icon: Eye },
    { to: '/clients', label: 'Manage clients', icon: Users },
  ]
  const actionBar = actions.map(({ to, label, icon: I, primary }) => <Button key={label} asChild variant={primary ? 'primary' : 'secondary'}><Link to={to}><I />{label}</Link></Button>)

  if (isLoading || !clients) return (
    <PageBody wide title="Dashboard" description="All clients at a glance.">
      <Skeleton className="h-20" />
      <div className="grid gap-6 lg:grid-cols-3"><Skeleton className="h-72 lg:col-span-2" /><Skeleton className="h-72" /></div>
    </PageBody>
  )
  if (clients.length === 0) return (
    <PageBody wide title="Dashboard" description="All clients at a glance.">
      <Panel><EmptyState icon={Users} title="No clients yet" description="Onboard your first client to start configuring its app." action={<Button asChild variant="primary"><Link to="/clients/new"><Plus />Onboard client</Link></Button>} /></Panel>
    </PageBody>
  )

  const stats = [
    ['Total clients', clients.length],
    ['Active', clients.filter((c) => c.status === 'active').length],
    ['Inactive', clients.filter((c) => c.status === 'inactive').length],
    ['Draft configs', clients.filter((c) => c.configState === 'draft').length],
    ['Published', clients.filter((c) => c.configState === 'published').length],
    ['Templates', useTemplateStore.getState().all().length],
  ] as const
  const byCat = Object.entries(clients.reduce<Record<string, number>>((a, c) => ({ ...a, [c.category]: (a[c.category] ?? 0) + 1 }), {})).map(([name, value]) => ({ name, value }))
  const recent = [...clients].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <PageBody wide title="Dashboard" description="All clients at a glance." actions={<div className="hidden flex-wrap gap-2 xl:flex">{actionBar}</div>}>
      <div className="flex flex-wrap gap-2 xl:hidden">{actionBar}</div>
      <dl className="grid grid-cols-2 gap-8 pt-2 md:grid-cols-3 xl:grid-cols-6">
        {stats.map(([l, v]) => <div key={l} className="flex flex-col gap-2"><dt className="text-[13px] text-muted">{l}</dt><dd className="text-[32px] font-semibold leading-10 tabular-nums tracking-[-0.03em]">{v}</dd></div>)}
      </dl>
      <div className="grid gap-x-16 gap-y-12 pt-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <SectionLabel aside={<Link to="/clients" className="flex items-center gap-0.5 text-[13px] text-muted transition-colors hover:text-fg">View all<ChevronRight className="size-3" /></Link>}>Recently modified</SectionLabel>
          <div className="-mx-3">
            {recent.slice(0, 6).map((c) => (
              <Link key={c.id} to={`/c/${c.id}/overview`} className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-surface-2">
                <ClientAvatar name={c.name} color={c.color} logo={c.logo} />
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{c.name}</div><div className="truncate text-[13px] text-muted">{c.category} · {[c.mediaProvider, c.authProvider].map(providerLabel).join(', ')}</div></div>
                <ConfigStateBadge state={c.configState} version={c.version} />
                <span className="w-20 text-right text-[13px] text-faint">{timeAgo(c.updatedAt)}</span>
              </Link>
            ))}
          </div>
        </section>
        <section>
          <SectionLabel>Clients by category</SectionLabel>
          <Panel className="h-[calc(100%-2.5rem)] min-h-56 p-4">
            <ResponsiveContainer>
              <BarChart data={byCat} layout="vertical" margin={{ left: 0, right: 8 }}>
                <XAxis type="number" hide allowDecimals={false} /><YAxis type="category" dataKey="name" width={96} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--muted)' }} />
                <Tooltip cursor={{ fill: 'var(--surface-3)' }} contentStyle={{ background: 'var(--surface-3)', border: 0, borderRadius: 8, fontSize: 12, boxShadow: '0 8px 24px rgba(0,0,0,.4)' }} />
                <Bar dataKey="value" radius={4} barSize={12}>{byCat.map((_, i) => <Cell key={i} fill="var(--brand)" />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        </section>
      </div>
      <section className="pt-6">
        <SectionLabel>Activity</SectionLabel>
        <div className="-mx-3">
          {recent.slice(0, 5).map((c) => {
            const pub = c.configState === 'published', I = pub ? Rocket : Pencil
            return (
              <div key={c.id} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-surface-2">
                <span className={`grid size-6 place-items-center rounded-full ${pub ? 'bg-success-tint text-success' : 'bg-warning-tint text-warning'}`}><I className="size-3" /></span>
                <span className="min-w-0 flex-1 truncate"><span className="font-medium">{c.name}</span> <span className="text-muted">{pub ? 'published' : 'updated'} · v{c.version}</span></span>
                <span className="text-[13px] text-faint">{timeAgo(c.updatedAt)}</span>
              </div>
            )
          })}
        </div>
      </section>
    </PageBody>
  )
}
