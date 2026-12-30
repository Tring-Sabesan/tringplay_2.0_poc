import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-md text-[13px] font-medium tracking-[-0.003em] transition-[background-color,color,box-shadow,filter,transform] duration-150 ease-[var(--ease)] active:translate-y-px disabled:pointer-events-none disabled:bg-surface-2 disabled:text-faint disabled:shadow-none disabled:bg-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--brand)_82%,white),var(--brand))] text-brand-fg shadow-[inset_0_1px_0_rgb(255_255_255/.45),0_0_0_1px_color-mix(in_srgb,var(--brand)_80%,black),0_4px_14px_-4px_color-mix(in_srgb,var(--brand)_60%,transparent)] hover:brightness-110',
        secondary: 'bg-surface text-fg shadow-[inset_0_0_0_1px_var(--border-strong),0_1px_2px_rgb(0_0_0/.2)] hover:bg-surface-3',
        ghost: 'text-muted hover:bg-surface-3 hover:text-fg',
        danger: 'bg-danger-tint text-danger-fg hover:bg-[color-mix(in_srgb,var(--danger-tint)_82%,var(--danger))]',
        'danger-solid': 'bg-[#d63440] text-white shadow-[inset_0_1px_0_rgb(255_255_255/.18),0_1px_2px_rgb(0_0_0/.3)] hover:bg-[#c42b37]',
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
