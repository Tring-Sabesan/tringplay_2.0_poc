import * as SwitchPrimitive from '@radix-ui/react-switch'
import { cn } from '@/lib/utils'

export function Switch({ checked, onChange, label, disabled, className }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; className?: string }) {
  return (
    <SwitchPrimitive.Root
      aria-label={label} checked={checked} onCheckedChange={onChange} disabled={disabled}
      className={cn('peer relative h-5 w-9 shrink-0 cursor-pointer rounded-full bg-control transition-colors duration-200 data-[state=checked]:bg-brand focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50', className)}
    >
      <SwitchPrimitive.Thumb className="block size-4 translate-x-[2px] rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/.35)] dark:bg-muted transition-[transform,background-color] duration-200 ease-[var(--ease)] data-[state=checked]:translate-x-[18px] data-[state=checked]:bg-brand-fg dark:data-[state=checked]:bg-brand-fg" />
    </SwitchPrimitive.Root>
  )
}
