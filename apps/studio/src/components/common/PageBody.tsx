import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function PageHeader({ title, description, actions, eyebrow, className }: { title: string; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-3', className)}>
      <div className="min-w-0">
        {eyebrow && <div className="mb-1.5 text-[13px] text-faint">{eyebrow}</div>}
        <h1 className="text-2xl font-semibold leading-8 tracking-[-0.02em]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-[22px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

/** Scrolling page container used by every non-canvas screen. 48px top / 56px sides, 1040 content (1120 wide). */
export function PageBody({ title, description, actions, children, wide }: { title: string; description?: ReactNode; actions?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className="h-full overflow-y-auto">
      <div className={cn('mx-auto animate-fade-in space-y-8 px-6 pb-20 pt-10 md:px-10 xl:px-14 xl:pt-12', wide ? 'max-w-[1232px]' : 'max-w-[1152px]')}>
        <PageHeader title={title} description={description} actions={actions} />
        {children}
      </div>
    </div>
  )
}

/** Tonal group: a raised fill on the sheet, no border. Prefer headings + whitespace; use only where a surface helps. */
export const Panel = ({ className, children }: { className?: string; children: ReactNode }) => <div className={cn('overflow-hidden rounded-xl bg-surface-2', className)}>{children}</div>

export const SectionLabel = ({ children, aside }: { children: ReactNode; aside?: ReactNode }) => (
  <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold leading-[26px] tracking-[-0.01em]">{children}</h2>{aside}</div>
)
