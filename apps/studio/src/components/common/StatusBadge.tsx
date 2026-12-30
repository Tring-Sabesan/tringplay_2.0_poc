import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { ConfigState, ClientStatus } from '@/features/clients/types/client'

export const ClientStatusBadge = ({ status }: { status: ClientStatus }) => <Badge dot tone={status === 'active' ? 'success' : 'neutral'} className="capitalize">{status}</Badge>
export const ConfigStateBadge = ({ state, version }: { state: ConfigState; version?: string }) => (
  <Badge dot tone={state === 'published' ? 'success' : 'brand'}>{version && <span className="tabular-nums">v{version}</span>}{version && '·'}{state === 'published' ? 'Published' : 'Draft'}</Badge>
)
export const VersionStatusBadge = ({ status }: { status: 'published' | 'draft' | 'archived' }) => <Badge tone={status === 'published' ? 'success' : status === 'draft' ? 'brand' : 'neutral'} className="capitalize">{status}</Badge>

export function ClientAvatar({ name, color, logo, size = 28, className }: { name: string; color: string; logo?: string | null; size?: number; className?: string }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) }
  if (logo) return <img src={logo} alt="" style={style} className={cn('shrink-0 rounded-lg object-contain', className)} />
  return <span style={{ ...style, background: color }} className={cn('grid shrink-0 place-items-center rounded-lg font-semibold text-white', className)}>{name[0]?.toUpperCase()}</span>
}
