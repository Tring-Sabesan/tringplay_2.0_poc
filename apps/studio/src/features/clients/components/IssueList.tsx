import { AlertTriangle, ArrowRight, CheckCircle2, XCircle } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import type { Issue } from '@/features/configuration/types'
import { cn } from '@/lib/utils'

const MODULE: Record<string, { slug: string; label: string }> = {
  provider: { slug: 'providers', label: 'Providers' }, general: { slug: 'general', label: 'General' }, platforms: { slug: 'platforms', label: 'Platforms' },
  builder: { slug: 'builder', label: 'Visual Builder' }, flags: { slug: 'features', label: 'Features' }, auth: { slug: 'features', label: 'Features' },
  subscription: { slug: 'features', label: 'Features' }, drm: { slug: 'features', label: 'Features' }, epg: { slug: 'features', label: 'Features' },
}

/** Validation issues as tinted rows; each links to the module that owns the field. */
export function IssueList({ issues, className }: { issues: Issue[]; className?: string }) {
  const { clientId } = useParams()
  if (!issues.length) return <p className="flex items-center gap-2 text-sm text-success"><CheckCircle2 className="size-4" />No validation issues.</p>
  return (
    <ul className={cn('max-h-72 space-y-1 overflow-y-auto', className)}>
      {[...issues].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1)).map((i, n) => {
        const err = i.severity === 'error', mod = i.group ? MODULE[i.group] : undefined
        const body = (
          <>
            <span className={cn('flex shrink-0', err ? 'text-danger' : 'text-warning')}>{err ? <XCircle className="size-4" /> : <AlertTriangle className="size-4" />}</span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{i.message}</span>{mod && <span className="block text-[13px] text-faint">{mod.label}</span>}</span>
            {mod && clientId && <span className="inline-flex items-center gap-1 text-[13px] font-medium text-brand">Fix<ArrowRight className="size-3.5" /></span>}
          </>
        )
        const cls = cn('flex items-center gap-3.5 rounded-[10px] px-4 py-3 text-fg', err ? 'bg-danger-tint' : 'bg-warning-tint')
        return <li key={n}>{mod && clientId ? <Link to={`/c/${clientId}/${mod.slug}`} className={cn(cls, 'transition-opacity hover:opacity-90')}>{body}</Link> : <div className={cls}>{body}</div>}</li>
      })}
    </ul>
  )
}
