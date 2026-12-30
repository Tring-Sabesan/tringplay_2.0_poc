import * as M from '@radix-ui/react-dropdown-menu'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export const DropdownMenu = M.Root
export const DropdownMenuTrigger = M.Trigger
export const DropdownMenuSeparator = ({ className, ...p }: ComponentProps<typeof M.Separator>) => <M.Separator className={cn('-mx-1 my-1 h-px bg-border-strong', className)} {...p} />
export const DropdownMenuLabel = ({ className, ...p }: ComponentProps<typeof M.Label>) => <M.Label className={cn('px-2 pb-1 pt-2 text-xs font-medium text-faint', className)} {...p} />

export function DropdownMenuContent({ className, align = 'end', sideOffset = 6, ...p }: ComponentProps<typeof M.Content>) {
  return (
    <M.Portal>
      <M.Content align={align} sideOffset={sideOffset} className={cn('z-[70] min-w-48 overflow-hidden rounded-lg bg-surface p-1 dark:bg-surface-2 text-[13px] shadow-pop data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1', className)} {...p} />
    </M.Portal>
  )
}
export function DropdownMenuItem({ className, danger, ...p }: ComponentProps<typeof M.Item> & { danger?: boolean }) {
  return <M.Item className={cn('flex cursor-pointer select-none items-center gap-2.5 rounded-sm px-2 h-8 outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[highlighted]:bg-surface-3 [&_svg]:size-4 [&_svg]:text-muted', danger && 'text-danger-fg data-[highlighted]:bg-danger-tint [&_svg]:text-danger-fg', className)} {...p} />
}
