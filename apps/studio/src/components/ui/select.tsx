import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { inputBase } from './input'

export type Option = string | { value: string; label: string; hint?: string }
const norm = (o: Option) => (typeof o === 'string' ? { value: o, label: o } : o)
// Radix forbids empty-string item values, so '' round-trips through a sentinel.
const EMPTY = '__empty__'

export function Select({ value, onChange, options, placeholder, className, label, disabled, size = 'md' }: {
  value: string; onChange: (v: string) => void; options: readonly Option[]; placeholder?: string; className?: string; label?: string; disabled?: boolean; size?: 'sm' | 'md'
}) {
  const opts = options.map(norm)
  return (
    <SelectPrimitive.Root value={value === '' ? EMPTY : value} onValueChange={(v) => onChange(v === EMPTY ? '' : v)} disabled={disabled}>
      <SelectPrimitive.Trigger aria-label={label} className={cn(inputBase, 'flex items-center justify-between gap-2 text-left data-[placeholder]:text-faint', size === 'sm' ? 'h-8 text-[13px]' : 'h-9', className)}>
        <span className="truncate"><SelectPrimitive.Value placeholder={placeholder} /></span>
        <SelectPrimitive.Icon asChild><ChevronDown className="size-3.5 shrink-0 text-faint transition-transform duration-200 [[data-state=open]>&]:rotate-180" /></SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content position="popper" sideOffset={4} className="z-[70] max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg bg-surface p-1 dark:bg-surface-2 text-[13px] shadow-pop data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1">
          <SelectPrimitive.Viewport>
            {opts.map((o) => (
              <SelectPrimitive.Item key={o.value} value={o.value === '' ? EMPTY : o.value} className="relative flex cursor-pointer select-none items-center gap-2 rounded-sm h-8 pl-7 pr-2 outline-none data-[highlighted]:bg-surface-3 data-[state=checked]:text-fg">
                <span className="absolute left-2 grid size-3.5 place-items-center"><SelectPrimitive.ItemIndicator><Check className="size-3.5 text-brand" /></SelectPrimitive.ItemIndicator></span>
                <SelectPrimitive.ItemText>{o.label}</SelectPrimitive.ItemText>
                {o.hint && <span className="ml-auto text-xs text-muted">{o.hint}</span>}
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
