import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowUpRight, Check, LayoutTemplate, Users, Play, ChevronDown, ChevronsUpDown, LogOut, Menu, Moon, Plus, Search, Sun, X } from 'lucide-react'
import * as D from '@radix-ui/react-dialog'
import { CLIENT_MODULES, NAV_GROUPS } from '@/constants/navigation'
import { useThemeStore } from '@/stores/themeStore'
import { useAuthStore } from '@/stores/authStore'
import { clientService } from '@/features/clients/services/clientService'
import { useIssues } from '@/features/clients/hooks/useIssues'
import { ClientActions } from '@/features/clients/components/ClientActions'
import { Toaster } from '@/components/feedback/Toaster'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { CommandPalette } from '@/components/common/CommandPalette'
import { ClientAvatar } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { ConfirmHost } from '@/components/ui/confirm'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const useRoute = () => {
  const { pathname } = useLocation()
  const parts = pathname.split('/').filter(Boolean)
  const clientId = parts[0] === 'c' ? parts[1] : undefined
  return { pathname, parts, clientId, module: clientId ? parts[2] ?? 'overview' : undefined }
}

const Mark = () => <div className="grid size-[26px] place-items-center rounded-[7px] bg-brand text-brand-fg"><Play className="size-3 fill-current" strokeWidth={1.75} /></div>

function NavItem({ to, label, icon: Icon, collapsed, onNavigate, badge, newTab }: { to: string; label: string; icon: React.ComponentType<{ className?: string }>; collapsed: boolean; onNavigate?: () => void; badge?: number; newTab?: boolean }) {
  const { pathname } = useLocation()
  const cls = (isActive: boolean) => cn('group relative flex h-8 items-center rounded-md text-sm font-medium transition-colors duration-150 ease-[var(--ease)]', collapsed ? 'w-8 justify-center' : 'gap-2.5 px-2.5', isActive ? 'bg-surface-3 text-fg' : 'text-muted hover:bg-[#17171A] hover:text-fg')
  const content = (isActive: boolean) => <><Icon className={cn('size-4 shrink-0 transition-colors', isActive ? 'text-brand' : 'text-faint')} />{!collapsed && label}{!collapsed && newTab && <ArrowUpRight aria-hidden className="ml-auto size-3.5 shrink-0 text-faint transition-colors group-hover:text-fg" />}{!collapsed && !!badge && <span className="ml-auto grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger-tint px-1.5 text-[11px] font-semibold text-danger-fg">{badge}</span>}</>
  // The visual builder is a workspace of its own, so it opens in a new browser tab.
  const link = newTab
    ? <a href={to} target="_blank" rel="noreferrer" aria-label={`${label} (opens in a new tab)`} className={cls(pathname === to)}>{content(pathname === to)}</a>
    : (
      <NavLink to={to} onClick={onNavigate} aria-label={label} className={({ isActive }) => cls(isActive)}>
        {({ isActive }) => content(isActive)}
      </NavLink>
    )
  return collapsed ? <Tooltip side="right" content={label}>{link}</Tooltip> : link
}

function Sidebar({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { clientId } = useRoute()
  const navigate = useNavigate()
  const { data: client } = useQuery({ queryKey: ['client', clientId], queryFn: () => clientService.get(clientId ?? ''), enabled: !!clientId })
  const issues = useIssues()
  const errors = issues.filter((i) => i.severity === 'error')
  const groups = clientId ? (['Build', 'Configure', 'Release'] as const).map((g) => ({ label: g, items: CLIENT_MODULES.filter((m) => m.group === g).map((m) => ({ to: `/c/${clientId}/${m.slug}`, label: m.label, icon: m.icon, newTab: m.slug === 'builder' })) })) : NAV_GROUPS
  const issuesIn = (slug: string) => errors.filter((i) => (i.group ?? '').toLowerCase().startsWith(slug)).length
  return (
    <nav className="flex h-full flex-col gap-5 overflow-y-auto px-2.5 pb-5 pt-2" aria-label="Primary">
      {clientId && client && !collapsed && (
        <Link to="/clients" onClick={onNavigate} className="flex items-center gap-2.5 rounded-lg p-2 transition-colors hover:bg-[#17171A]">
          <ClientAvatar size={32} name={client.name} color={client.color} logo={client.logo} />
          <div className="min-w-0 flex-1 leading-tight"><div className="truncate text-sm font-semibold">{client.name}</div><div className="mt-0.5 truncate text-xs text-faint">{client.category}</div></div>
          <ChevronsUpDown className="size-3.5 text-faint" />
        </Link>
      )}
      {groups.map((g) => (
        <div key={g.label}>
          {!collapsed && <div className="px-2.5 pb-1.5 text-xs font-medium text-faint">{g.label}</div>}
          <div className={cn('space-y-0.5', collapsed && 'flex flex-col items-center gap-1 space-y-0')}>
            {g.items.map((i) => <NavItem key={i.to} {...i} collapsed={collapsed} onNavigate={onNavigate} badge={clientId ? issuesIn(i.to.split('/').pop() ?? '') : undefined} />)}
          </div>
        </div>
      ))}
      <div className="flex-1" />
      {clientId && errors.length > 0 && !collapsed && (
        <button onClick={() => { navigate(`/c/${clientId}/overview`); onNavigate?.() }} className="rounded-[10px] bg-surface p-3.5 text-left transition-colors hover:bg-surface-2">
          <div className="text-[13px] font-medium">Needs attention</div>
          <div className="mt-1 text-xs text-danger-fg">{errors.length} required {errors.length === 1 ? 'field' : 'fields'} to complete</div>
        </button>
      )}
      {clientId && !collapsed && (
        <div className="space-y-0.5">
          <NavItem to="/templates" label="Templates" icon={LayoutTemplate} collapsed={false} onNavigate={onNavigate} />
          <NavItem to="/clients" label="All clients" icon={Users} collapsed={false} onNavigate={onNavigate} />
        </div>
      )}
    </nav>
  )
}

function Breadcrumbs() {
  const { parts, clientId } = useRoute()
  const navigate = useNavigate()
  const { data: clients = [] } = useQuery({ queryKey: ['clients'], queryFn: clientService.list })
  const client = clients.find((c) => c.id === clientId)
  const pretty = (s: string) => (s === 'json' ? 'JSON' : s).replace(/-/g, ' ').replace(/^./, (m) => m.toUpperCase())
  const sep = <span className="text-[#3A3A41]">/</span>
  if (clientId) {
    return (
      <div className="flex min-w-0 overflow-hidden text-sm">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button aria-label="Selected client" className="flex min-w-0 items-center gap-2 rounded-md px-2 py-1 font-medium text-fg outline-none transition-colors hover:bg-[#17171A] data-[state=open]:bg-[#17171A]">
                {client && <ClientAvatar size={18} name={client.name} color={client.color} logo={client.logo} />}<span className="min-w-0 max-w-40 truncate max-lg:hidden">{client?.name ?? clientId}</span><ChevronDown className="size-3.5 text-faint" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60">
              <DropdownMenuLabel>Switch client</DropdownMenuLabel>
              <div className="max-h-64 overflow-y-auto">{clients.map((c) => (
                <DropdownMenuItem key={c.id} onSelect={() => navigate(`/c/${c.id}/${parts[2] ?? 'overview'}`)}><ClientAvatar size={18} name={c.name} color={c.color} logo={c.logo} /><span className="flex-1 truncate">{c.name}</span>{c.id === clientId && <Check className="!text-brand" />}</DropdownMenuItem>
              ))}</div>
              <DropdownMenuSeparator /><DropdownMenuItem onSelect={() => navigate('/clients/new')}><Plus />Onboard new client</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
      </div>
    )
  }
  return (
    <ol className="flex min-w-0 items-center gap-1.5 text-sm text-muted">
      {parts.map((p, i) => <li key={i} className="flex min-w-0 items-center gap-1.5">{i > 0 && sep}{i < parts.length - 1 ? <Link to={`/${parts.slice(0, i + 1).join('/')}`} className="truncate transition-colors hover:text-fg">{p === 'new' ? 'Onboard' : pretty(p)}</Link> : <span className="truncate font-medium text-fg">{p === 'new' ? 'Onboard' : pretty(p)}</span>}</li>)}
    </ol>
  )
}

function FocusCrumb({ clientId }: { clientId: string }) {
  const { data: client } = useQuery({ queryKey: ['client', clientId], queryFn: () => clientService.get(clientId) })
  return (
    <div className="flex min-w-0 items-center gap-2 text-sm">
      <Link to={`/c/${clientId}/overview`} aria-label="Back to overview" className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-muted transition-colors hover:bg-[#17171A] hover:text-fg"><ArrowLeft className="size-3.5" /><span className="hidden sm:inline">Back to overview</span></Link>
      <span className="text-[#3A3A41]">/</span>
      <span className="min-w-0 truncate font-medium text-fg">{client?.name ?? clientId}<span className="hidden md:inline"> · Visual Builder</span></span>
    </div>
  )
}

function TemplateCrumb() {
  return (
    <div className="flex min-w-0 items-center gap-2 text-sm">
      <Link to="/templates" className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-muted transition-colors hover:bg-[#17171A] hover:text-fg"><ArrowLeft className="size-3.5" />Templates</Link>
      <span className="text-[#3A3A41]">/</span>
      <span className="min-w-0 truncate font-medium text-fg">Template Builder</span>
    </div>
  )
}

function AccountMenu() {
  const user = useAuthStore((s) => s.user)
  const signOut = useAuthStore((s) => s.signOut)
  const { mode, toggle } = useThemeStore()
  const navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button aria-label="Account" className="grid size-[30px] place-items-center rounded-full bg-brand-tint text-xs font-semibold uppercase text-brand outline-none transition-transform hover:scale-105 active:scale-95">{user?.name?.[0] ?? 'A'}</button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <div className="px-2 py-1.5"><div className="truncate text-[13px] font-medium">{user?.name}</div><div className="truncate text-xs text-muted">{user?.email}</div></div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={toggle}>{mode === 'dark' ? <Sun /> : <Moon />}{mode === 'dark' ? 'Light mode' : 'Dark mode'}</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate('/settings')}>Settings</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate('/users')}>Team</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem danger onSelect={() => { signOut(); navigate('/login') }}><LogOut />Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function AppShell() {
  const [drawer, setDrawer] = useState(false)
  const [palette, setPalette] = useState(false)
  const { parts, clientId, module } = useRoute()
  // The visual builder is a focused workspace: no sidebar, just a way back.
  const templateBuilder = parts[0] === 'templates' && parts[1] === 'builder'
  const focus = module === 'builder' || templateBuilder
  const routeKey = clientId ? `c/${clientId}` : parts.join('/')
  const collapsed = false

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p) } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [])

  return (
    <TooltipProvider>
      <div className="flex h-screen flex-col bg-bg">
        <header className="relative z-20 flex min-h-14 shrink-0 items-center gap-4 px-4 py-2.5">
          {!focus && <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setDrawer(true)} className="lg:hidden"><Menu /></Button>}
          <Link to="/dashboard" aria-label="TringPlay Studio home" className="flex shrink-0 items-center"><span className="sm:hidden"><Mark /></span><span className="hidden items-center gap-2 sm:flex"><img src="/tringplay-logo.svg" alt="TringPlay" className="h-[36px] w-auto" /></span></Link>
          <div className="min-w-0 flex-1">{templateBuilder ? <TemplateCrumb /> : focus && clientId ? <FocusCrumb clientId={clientId} /> : <Breadcrumbs />}</div>
          <Tooltip content="Search or jump to… (⌘K)"><Button variant="ghost" size="icon" aria-label="Search" onClick={() => setPalette(true)}><Search /></Button></Tooltip>
          {clientId && <ClientActions clientId={clientId} showIssues={focus} />}
          <AccountMenu />
        </header>

        <div className="flex min-h-0 flex-1 gap-0">
          {!focus && <aside className={cn('hidden shrink-0 transition-[width] duration-200 ease-out lg:block', collapsed ? 'w-14' : 'w-[232px]')}><Sidebar collapsed={collapsed} /></aside>}
          <D.Root open={drawer && !focus} onOpenChange={setDrawer}>
            <D.Portal>
              <D.Overlay className="fixed inset-0 z-40 bg-black/60 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 lg:hidden" />
              <D.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-40 w-64 bg-bg shadow-pop outline-none duration-200 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left lg:hidden">
                <D.Title className="sr-only">Navigation</D.Title>
                <div className="flex h-14 items-center justify-between px-4"><span className="text-sm font-semibold">Menu</span><D.Close aria-label="Close menu" className="rounded-md p-1.5 text-muted hover:bg-surface-3"><X className="size-4" /></D.Close></div>
                <Sidebar collapsed={false} onNavigate={() => setDrawer(false)} />
              </D.Content>
            </D.Portal>
          </D.Root>
          <main className={cn('min-w-0 flex-1 overflow-hidden rounded-xl bg-surface mb-2 mr-2', focus ? 'ml-2' : 'max-lg:ml-2')}><ErrorBoundary><div key={routeKey} className="h-full animate-fade-in"><Outlet /></div></ErrorBoundary></main>
        </div>
        <CommandPalette open={palette} onOpenChange={setPalette} />
        <ConfirmHost />
        <Toaster />
      </div>
    </TooltipProvider>
  )
}
