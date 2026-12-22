import * as SliderPrimitive from '@radix-ui/react-slider'
import { cn } from '@/lib/utils'

export function Slider({ value, min, max, step = 1, onChange, label, className }: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void; label: string; className?: string }) {
  return (
    <SliderPrimitive.Root aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} className={cn('relative flex h-5 w-full touch-none select-none items-center', className)}>
      <SliderPrimitive.Track className="relative h-1 grow overflow-hidden rounded-full bg-[#2A2A30]"><SliderPrimitive.Range className="absolute h-full bg-brand" /></SliderPrimitive.Track>
      <SliderPrimitive.Thumb aria-label={label} className="block size-4 rounded-full bg-fg shadow-[0_0_0_3px_var(--surface)] outline-none transition-transform duration-100 hover:scale-110 focus-visible:shadow-[var(--focus-ring)] active:scale-95" />
    </SliderPrimitive.Root>
  )
}
