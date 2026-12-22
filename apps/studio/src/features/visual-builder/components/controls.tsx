import { useEffect, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Input, Textarea, inputBase } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Slider as SliderUi } from '@/components/ui/slider'
import { Switch as SwitchUi } from '@/components/ui/switch'

export const inputClass = inputBase
export const Switch = SwitchUi

/** Collapsible inspector group. Open state animates with the grid-rows trick. */
export function Section({ title, children, collapsible = false, defaultOpen = true, aside }: { title: string; children?: ReactNode; collapsible?: boolean; defaultOpen?: boolean; aside?: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen)
  const shown = !collapsible || open
  return (
    <section className="pb-2">
      <div className={cn('flex items-center justify-between px-4', collapsible ? 'py-2.5' : 'pb-1 pt-4')}>
        {collapsible ? (
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="-mx-1 flex flex-1 items-center gap-1 rounded px-1 text-left text-xs font-semibold text-fg">
            <ChevronDown className={cn('size-3.5 text-faint transition-transform duration-200', !open && '-rotate-90')} />{title}
          </button>
        ) : <h3 className="text-xs font-semibold text-fg">{title}</h3>}
        {aside}
      </div>
      <div className={cn('grid transition-[grid-template-rows] duration-200 ease-out', shown ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden"><div className="space-y-4 px-4 pb-4 pt-2">{children}</div></div>
      </div>
    </section>
  )
}

export const Field = ({ label, value, children }: { label: string; value?: ReactNode; children: ReactNode }) => (
  <label className="block space-y-1.5">
    <span className="flex items-center justify-between text-xs font-medium text-muted"><span>{label}</span>{value !== undefined && <span className="font-mono text-xs text-fg tabular-nums">{value}</span>}</span>
    {children}
  </label>
)
export const TextField = ({ label, value, onChange, multiline, placeholder }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean; placeholder?: string }) => (
  <Field label={label}>{multiline ? <Textarea rows={3} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /> : <Input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />}</Field>
)
export function SelectField<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return <Field label={label}><Select label={label} value={value} options={options} onChange={(v) => onChange(v as T)} /></Field>
}
export const Slider = ({ label, value, min, max, step = 1, unit = '', onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void }) => (
  <Field label={label} value={`${value}${unit}`}><SliderUi label={label} value={value} min={min} max={max} step={step} onChange={onChange} /></Field>
)

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const expand = (v: string) => (v.length === 4 ? `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}` : v)

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-muted">{label}</span>
      <div className="flex items-center gap-1.5">
        <input type="color" aria-label={`${label} color`} value={HEX.test(value) ? expand(value) : '#000000'} onChange={(e) => onChange(e.target.value)} className="size-7 shrink-0 cursor-pointer rounded-md border-0 bg-surface-3 p-0.5" />
        <Input aria-label={`${label} hex`} value={draft} spellCheck={false} onChange={(e) => { setDraft(e.target.value); if (HEX.test(e.target.value)) onChange(e.target.value) }} onBlur={() => setDraft(value)} className="h-8 w-[88px] px-2 font-mono text-xs uppercase" />
      </div>
    </div>
  )
}

export const Toggle = ({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) => (
  <div className="flex items-center justify-between gap-3">
    <div className="min-w-0"><div className="text-[13px]">{label}</div>{hint && <div className="text-xs text-muted">{hint}</div>}</div>
    <SwitchUi label={label} checked={checked} onChange={onChange} />
  </div>
)
