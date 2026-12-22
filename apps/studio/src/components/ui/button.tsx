import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-md text-[13px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 ease-[var(--ease)] active:translate-y-px disabled:pointer-events-none disabled:bg-surface-2 disabled:text-faint [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-brand font-semibold text-brand-fg hover:bg-brand-hover',
        secondary: 'bg-surface-3 text-fg hover:bg-[color-mix(in_srgb,var(--surface-3)_80%,var(--fg))]',
        ghost: 'text-muted hover:bg-surface-3 hover:text-fg',
        danger: 'bg-danger-tint text-danger-fg hover:bg-[color-mix(in_srgb,var(--danger-tint)_82%,var(--danger))]',
        'danger-solid': 'bg-danger-tint text-danger-fg hover:bg-[color-mix(in_srgb,var(--danger-tint)_82%,var(--danger))]',
        link: 'h-auto p-0 text-brand hover:underline',
      },
      size: { sm: 'h-7 px-3 text-xs', md: 'h-8 px-3.5', lg: 'h-9 px-4', icon: 'size-8', 'icon-sm': 'size-7 [&_svg]:size-3.5' },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
)

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
}

export function Button({ className, variant, size, asChild, loading, disabled, children, type = 'button', ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || loading} type={asChild ? undefined : type} {...props}>
      {asChild ? children : <>{loading && <Loader2 className="animate-spin" />}{children}</>}
    </Comp>
  )
}
