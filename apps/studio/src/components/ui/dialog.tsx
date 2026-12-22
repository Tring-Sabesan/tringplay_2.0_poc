import * as D from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const SIZES = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' } as const

export function Dialog({ open = true, onOpenChange, title, description, size = 'md', children, footer, bodyClassName }: {
  open?: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; size?: keyof typeof SIZES; children: ReactNode; footer?: ReactNode; bodyClassName?: string
}) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <D.Content
          aria-describedby={description ? undefined : undefined}
          className={cn('fixed left-1/2 top-1/2 z-50 flex max-h-[88vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl bg-surface-2 shadow-[0_0_0_1px_var(--border-strong),0_24px_64px_rgb(0_0_0/.6)] outline-none duration-200 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-top-[48%]', SIZES[size])}
        >
          <div className="flex items-start justify-between gap-4 px-6 pb-2 pt-6">
            <div className="min-w-0">
              <D.Title className="text-[17px] font-semibold">{title}</D.Title>
              {description ? <D.Description className="mt-1.5 text-sm leading-relaxed text-muted">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
            </div>
            <D.Close aria-label="Close" className="-mr-1.5 rounded-md p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-fg"><X className="size-4" /></D.Close>
          </div>
          <div className={cn('min-h-0 flex-1 overflow-y-auto px-6 py-4', bodyClassName)}>{children}</div>
          {footer && <div className="flex items-center justify-end gap-2 px-6 pb-6 pt-3">{footer}</div>}
        </D.Content>
      </D.Portal>
    </D.Root>
  )
}
