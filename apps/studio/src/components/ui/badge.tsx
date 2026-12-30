import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 h-[22px] text-xs font-medium shadow-[inset_0_0_0_1px_color-mix(in_srgb,currentColor_28%,transparent)]', {
  variants: {
    tone: {
      neutral: 'bg-surface-3 text-muted',
      brand: 'bg-brand-tint text-brand',
      success: 'bg-success-tint text-success',
      warning: 'bg-warning-tint text-warning',
      danger: 'bg-danger-tint text-danger-fg',
    },
  },
  defaultVariants: { tone: 'neutral' },
})
const dotTone = { neutral: 'bg-faint', brand: 'bg-brand', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger' } as const

export function Badge({ className, tone = 'neutral', dot, children, ...props }: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants> & { dot?: boolean }) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props}>{dot && <span className={cn('size-1.5 rounded-full', dotTone[tone ?? 'neutral'])} />}{children}</span>
}
