import { useState } from 'react'
import { Trash2, UserPlus } from 'lucide-react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PageBody, SectionLabel } from '@/components/common/PageBody'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Tooltip } from '@/components/ui/tooltip'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/stores/toastStore'

type Role = 'admin' | 'editor' | 'viewer'
interface U { email: string; name: string; role: Role }
const useUsers = create<{ users: U[]; set: (u: U[]) => void }>()(persist((set) => ({ users: [{ email: 'admin@tringplay.com', name: 'Admin', role: 'admin' }, { email: 'maya@tringplay.com', name: 'Maya Chen', role: 'editor' }], set: (users) => set({ users }) }), { name: 'tp-users' }))
const ROLES: Role[] = ['admin', 'editor', 'viewer']

export default function UsersPage() {
  const { users, set } = useUsers()
  const me = useAuthStore((s) => s.user?.email)
  const [email, setEmail] = useState(''); const [role, setRole] = useState<Role>('editor')
  const invite = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast('Enter a valid email', 'error')
    if (users.some((u) => u.email === email)) return toast('User already exists', 'error')
    set([...users, { email, name: email.split('@')[0], role }]); setEmail(''); toast('User added')
  }
  return (
    <PageBody title="Team" description="Administrators who can access TringPlay Studio.">
      <form onSubmit={invite} className="flex flex-wrap items-center gap-2">
        <Input className="w-72" placeholder="Email address" aria-label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Select size="md" label="Role" className="w-32" value={role} onChange={(v) => setRole(v as Role)} options={ROLES} />
        <Button type="submit" variant="primary"><UserPlus />Add</Button>
      </form>
      <section>
        <SectionLabel aside={<span className="text-[13px] text-faint">{users.length} member{users.length === 1 ? '' : 's'}</span>}>Members</SectionLabel>
        <div className="-mx-3">{users.map((u) => (
          <div key={u.email} className="flex items-center gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-surface-2">
            <span className="grid size-8 place-items-center rounded-full bg-surface-3 text-xs font-semibold uppercase">{u.name[0]}</span>
            <div className="min-w-0 flex-1"><div className="flex items-center gap-2 text-sm font-medium">{u.name}{u.email === me && <Badge tone="brand">you</Badge>}</div><div className="truncate text-[13px] text-muted">{u.email}</div></div>
            <Select size="sm" label={`Role for ${u.email}`} className="w-28" value={u.role} options={ROLES} onChange={(v) => set(users.map((x) => (x.email === u.email ? { ...x, role: v as Role } : x)))} />
            <Tooltip content={u.email === me ? 'You can’t remove yourself' : 'Remove'}>
              <span><Button variant="ghost" size="icon-sm" aria-label={`Remove ${u.email}`} disabled={u.email === me} onClick={() => set(users.filter((x) => x.email !== u.email))}><Trash2 /></Button></span>
            </Tooltip>
          </div>))}</div>
      </section>
    </PageBody>
  )
}
