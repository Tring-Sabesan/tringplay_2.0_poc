import * as D from '@radix-ui/react-dialog'
import { useQuery } from '@tanstack/react-query'
import { CornerDownLeft, Plus, Search, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CLIENT_MODULES, NAV_GROUPS } from '@/constants/navigation'
import { clientService } from '@/features/clients/services/clientService'
import { useSelectedClient } from '@/stores/selectedClientStore'
import { cn } from '@/lib/utils'
import { Kbd } from '@/components/ui/kbd'
import { ClientAvatar } from './StatusBadge'

interface Cmd { id: string; group: string; label: string; hint?: string; icon?: LucideIcon; avatar?: { name: string; color: string; logo: string | null }; run: () => void }

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const selected = useSelectedClient((s) => s.clientId)
  const { data: clients = [] } = useQuery({ queryKey: ['clients'], queryFn: clientService.list })
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const clientId = pathname.match(/^\/c\/([^/]+)/)?.[1] ?? selected ?? clients[0]?.id

  useEffect(() => { if (open) { setQ(''); setIdx(0) } }, [open])

  const all = useMemo<Cmd[]>(() => {
    const go = (to: string) => () => navigate(to)
    const out: Cmd[] = [{ id: 'new', group: 'Actions', label: 'Onboard new client', icon: Plus, run: go('/clients/new') }]
    NAV_GROUPS.forEach((g) => g.items.forEach((i) => out.push({ id: i.to, group: 'Go to', label: i.label, icon: i.icon, run: go(i.to) })))
    const current = clients.find((c) => c.id === clientId)
    if (current) CLIENT_MODULES.forEach((m) => out.push({ id: `m-${m.slug}`, group: current.name, label: m.label, icon: m.icon, run: go(`/c/${current.id}/${m.slug}`) }))
    clients.forEach((c) => out.push({ id: `c-${c.id}`, group: 'Clients', label: c.name, hint: c.category, avatar: c, run: go(`/c/${c.id}/overview`) }))
    return out
  }, [clients, clientId, navigate])

  const list = useMemo(() => { const s = q.trim().toLowerCase(); return s ? all.filter((c) => `${c.label} ${c.group}`.toLowerCase().includes(s)) : all }, [all, q])
  const run = (c?: Cmd) => { if (!c) return; onOpenChange(false); c.run() }

  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <D.Content className="fixed left-1/2 top-[16vh] z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-xl bg-surface shadow-pop outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <D.Title className="sr-only">Command palette</D.Title><D.Description className="sr-only">Search pages and clients</D.Description>
          <div className="flex items-center gap-2.5 border-b border-border px-4">
            <Search className="size-4 text-faint" />
            <input
              autoFocus value={q} placeholder="Search pages and clients…" aria-label="Search commands"
              onChange={(e) => { setQ(e.target.value); setIdx(0) }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, list.length - 1)) }
                if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)) }
                if (e.key === 'Enter') run(list[idx])
              }}
              className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-faint"
            />
            <Kbd>esc</Kbd>
          </div>
          <div className="max-h-80 overflow-y-auto p-1.5">
            {list.length === 0 && <div className="px-3 py-8 text-center text-[13px] text-muted">No results for “{q}”.</div>}
            {list.map((c, i) => (
              <div key={c.id}>
                {(i === 0 || list[i - 1].group !== c.group) && <div className="px-2.5 pb-1 pt-2.5 text-[11px] font-medium text-faint">{c.group}</div>}
                <button
                  ref={(el) => { if (el && i === idx) el.scrollIntoView({ block: 'nearest' }) }}
                  onMouseMove={() => setIdx(i)} onClick={() => run(c)}
                  className={cn('flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px]', i === idx ? 'bg-surface-2' : '')}
                >
                  {c.avatar ? <ClientAvatar size={18} {...c.avatar} /> : c.icon && <c.icon className="size-4 text-muted" />}
                  <span className="flex-1 truncate">{c.label}</span>
                  {c.hint && <span className="text-xs text-muted">{c.hint}</span>}
                  {i === idx && <CornerDownLeft className="size-3.5 text-faint" />}
                </button>
              </div>
            ))}
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  )
}
