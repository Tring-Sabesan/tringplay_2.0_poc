import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Tooltip } from './tooltip'

export interface SegmentItem<T extends string | number> { value: T; label?: string; icon?: LucideIcon; tip?: string }

/** Compact pill switcher (page picker, device picker, mode picker). */
export function Segmented<T extends string | number>({ value, onChange, items, className, ariaLabel }: { value: T; onChange: (v: T) => void; items: SegmentItem<T>[]; className?: string; ariaLabel?: string }) {
  return (
    <div role="tablist" aria-label={ariaLabel} className={cn('inline-flex items-center gap-0.5 rounded-lg bg-surface-2 p-[3px] shadow-[inset_0_0_0_1px_var(--border)]', className)}>
      {items.map(({ value: v, label, icon: Icon, tip }) => {
        const on = v === value
        return (
          <Tooltip key={String(v)} content={tip}>
            <button role="tab" aria-selected={on} onClick={() => onChange(v)} className={cn('flex h-7 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[13px] font-medium transition-[background-color,color] duration-150 [&_svg]:size-3.5', on ? 'bg-control text-fg shadow-raise dark:bg-control' : 'text-muted hover:text-fg')}>
              {Icon && <Icon />}{label}
            </button>
          </Tooltip>
        )
      })}
    </div>
  )
}
