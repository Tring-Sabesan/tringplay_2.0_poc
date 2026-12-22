import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowUpDown, ExternalLink, MoreHorizontal, Plus, Power, Search, Trash2, Users } from 'lucide-react'
import { CATEGORIES } from '@/constants/catalog'
import { PageBody } from '@/components/common/PageBody'
import { ClientAvatar, ClientStatusBadge, ConfigStateBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { confirmDialog } from '@/components/ui/confirm'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { EmptyState } from '@/components/ui/empty-state'
import { SearchInput } from '@/components/ui/input'
import { Segmented } from '@/components/ui/segmented'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, THead, Th, Tr, Td } from '@/components/ui/table'
import { timeAgo } from '@/lib/utils'
import { clientService } from '../services/clientService'
import { providerLabel } from '../types/labels'
import type { Client } from '../types/client'

type SortKey = 'name' | 'updatedAt'
const PAGE = 8

export default function ClientsPage() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const { data = [], isLoading } = useQuery({ queryKey: ['clients'], queryFn: clientService.list })
  const [q, setQ] = useState(''); const [cat, setCat] = useState('All'); const [status, setStatus] = useState('All')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'updatedAt', dir: -1 }); const [page, setPage] = useState(0)
  const inv = { onSuccess: () => qc.invalidateQueries({ queryKey: ['clients'] }) }
  const remove = useMutation({ mutationFn: clientService.remove, ...inv })
  const toggle = useMutation({ mutationFn: (c: Client) => clientService.setStatus(c.id, c.status === 'active' ? 'inactive' : 'active'), ...inv })

  const rows = useMemo(() => data
    .filter((c) => (cat === 'All' || c.category === cat) && (status === 'All' || c.status === status) && `${c.name} ${c.id}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a[sort.key] < b[sort.key] ? -1 : 1) * sort.dir), [data, q, cat, status, sort])
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)); const cur = Math.min(page, pages - 1)
  const visible = rows.slice(cur * PAGE, cur * PAGE + PAGE)
  const th = (label: string, key?: SortKey) => <Th>{key ? <button className="flex items-center gap-1 transition-colors hover:text-fg" onClick={() => setSort((s) => ({ key, dir: s.key === key ? (-s.dir as 1 | -1) : 1 }))}>{label}<ArrowUpDown className="size-3" /></button> : label}</Th>
  const onDelete = async (c: Client) => {
    if (await confirmDialog({ title: `Delete ${c.name}?`, description: 'This removes the client from the workspace.', confirmLabel: 'Delete', destructive: true })) remove.mutate(c.id)
  }

  return (
    <PageBody wide title="Clients" description={`${data.length} client${data.length === 1 ? '' : 's'} onboarded. Every OTT app you manage, with its current release.`}
      actions={<Button asChild variant="primary"><Link to="/clients/new"><Plus />Onboard client</Link></Button>}>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput className="w-64" icon={<Search />} value={q} onChange={(e) => { setQ(e.target.value); setPage(0) }} placeholder="Search name or ID" aria-label="Search clients" />
        <Select size="md" label="Category" className="w-44" value={cat} onChange={(v) => { setCat(v); setPage(0) }} options={['All', ...CATEGORIES]} />
        <Segmented ariaLabel="Status" value={status} onChange={(v) => { setStatus(v); setPage(0) }} items={[{ value: 'All', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} />
        <span className="ml-auto text-[13px] text-faint">{rows.length} results</span>
      </div>
      <div>
        {isLoading ? <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}</div>
        : visible.length === 0 ? <EmptyState icon={Users} title="No clients found" description="Adjust filters or onboard a new client." />
        : <div className="overflow-x-auto"><Table>
          <THead><tr>{th('Client', 'name')}{th('Category')}{th('Providers')}{th('Status')}{th('Version')}{th('Updated', 'updatedAt')}<Th /></tr></THead>
          <tbody>{visible.map((c) => (
            <Tr key={c.id}>
              <Td><div className="flex items-center gap-2.5"><ClientAvatar name={c.name} color={c.color} logo={c.logo} /><div><Link to={`/c/${c.id}/overview`} className="text-sm font-medium transition-colors hover:text-brand">{c.name}</Link><div className="font-mono text-xs text-faint">{c.id}</div></div></div></Td>
              <Td>{c.category}</Td>
              <Td className="text-muted">{[c.mediaProvider, c.authProvider].map(providerLabel).join(', ')}</Td>
              <Td><ClientStatusBadge status={c.status} /></Td>
              <Td><ConfigStateBadge state={c.configState} version={c.version} /></Td>
              <Td className="whitespace-nowrap text-muted">{timeAgo(c.updatedAt)}</Td>
              <Td className="w-10 pr-3 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={`Actions for ${c.name}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => navigate(`/c/${c.id}/overview`)}><ExternalLink />Open</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => toggle.mutate(c)}><Power />{c.status === 'active' ? 'Deactivate' : 'Activate'}</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem danger onSelect={() => void onDelete(c)}><Trash2 />Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </Td>
            </Tr>))}</tbody>
        </Table></div>}
      </div>
      <div className="flex items-center justify-end gap-3 text-[13px] text-muted">
        <Button size="sm" disabled={cur === 0} onClick={() => setPage(cur - 1)}>Previous</Button>
        <span className="tabular-nums">{cur + 1} / {pages}</span>
        <Button size="sm" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next</Button>
      </div>
    </PageBody>
  )
}
