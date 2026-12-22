import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { PLATFORM_DEFS, PLATFORM_FIELDS, appliesTo, type PlatformField } from '@/features/configuration/schemas/platformSchema'
import { platformValue } from '@/features/configuration/generators/generateJson'
import type { SettingValue } from '@/features/configuration/types'
import { cn } from '@/lib/utils'

function Control({ f, value, onChange }: { f: PlatformField; value: SettingValue; onChange: (v: SettingValue) => void }) {
  if (f.type === 'boolean') return <Switch label={f.label} checked={value === true} onChange={onChange} />
  if (f.type === 'select') return <Select label={f.label} className="w-full" value={String(value)} options={f.options ?? []} onChange={onChange} />
  if (f.type === 'number') return <Input aria-label={f.label} type="number" className="w-28" value={typeof value === 'number' ? value : ''} onChange={(e) => onChange(Number(e.target.value))} />
  if (f.type === 'color') return <input aria-label={f.label} type="color" value={String(value)} onChange={(e) => onChange(e.target.value)} className="size-8 cursor-pointer rounded-md bg-surface-2 p-0.5" />
  return <Input aria-label={f.label} className="w-full" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
}

export default function PlatformsPage() {
  const config = useBuilderStore((s) => s.config)
  const [pid, setPid] = useState('web')
  if (!config) return null
  const { setOverride } = useBuilderStore.getState()
  const def = PLATFORM_DEFS.find((p) => p.id === pid) ?? PLATFORM_DEFS[0]
  const active = platformValue(config, def.id, 'is_active') !== false
  // `is_active` is the switch in the banner, not one of the cards.
  const fields = active ? PLATFORM_FIELDS.filter((f) => appliesTo(f, def) && f.key !== 'is_active') : []
  const sections = [...new Set(fields.map((f) => f.section))]
  const overrides = config.platformOverrides[def.id] ?? {}

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1600px] animate-fade-in px-6 pb-16">
        <div className="sticky top-0 z-10 -mx-6 space-y-3 bg-surface px-6 pb-3 pt-5">
          <div>
            <h1 className="text-xl font-semibold tracking-[-0.02em]">Platform Settings</h1>
            <p className="text-[13px] text-muted">A change here applies to one platform only; global settings and other platforms stay as they are.</p>
          </div>
          <nav aria-label="Platforms" className="flex gap-1 overflow-x-auto">
            {PLATFORM_DEFS.map((p) => {
              const on = platformValue(config, p.id, 'is_active') !== false
              const n = Object.keys(config.platformOverrides[p.id] ?? {}).filter((k) => k !== 'is_active').length
              return (
                <button key={p.id} onClick={() => setPid(p.id)} aria-current={pid === p.id ? 'page' : undefined} className={cn('flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-medium transition-colors', pid === p.id ? 'bg-fg text-bg' : 'bg-surface-2 text-muted hover:bg-surface-3 hover:text-fg')}>
                  <span className={cn('size-1.5 rounded-full', on ? 'bg-success' : 'bg-border-strong')} title={on ? 'Active' : 'Inactive'} />
                  {p.label}
                  {n > 0 && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-tint px-1 text-[11px] text-brand" title={`${n} overrides`}>{n}</span>}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="space-y-7 pt-2">
          <div className={cn('flex items-center gap-4 rounded-xl px-4 py-3', active ? 'bg-success-tint' : 'bg-surface-2')}>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">{def.label} is {active ? 'active' : 'inactive'}</div>
              <p className="text-[13px] text-muted">{active ? 'It receives this client’s configuration.' : 'It receives no configuration. Turn it on to edit its settings.'}</p>
            </div>
            <Switch label={`Client active on ${def.label}`} checked={active} onChange={(v) => setOverride(def.id, 'is_active', v)} />
          </div>

          {sections.map((sec) => (
            <section key={sec} className="space-y-3">
              <h2 className="text-sm font-semibold">{sec === 'Common' ? `${def.label} settings` : sec}</h2>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-3">
                {fields.filter((f) => f.section === sec).map((f) => {
                  const overridden = f.key in overrides
                  const value = platformValue(config, def.id, f.key)
                  const control = <Control f={f} value={value} onChange={(v) => setOverride(def.id, f.key, v)} />
                  const toggle = f.type === 'boolean'
                  return (
                    <div key={f.key} className={cn('flex flex-col gap-2 rounded-xl bg-surface-2 p-4 ring-1', overridden ? 'ring-brand/50' : 'ring-transparent')}>
                      <div className="flex items-start gap-3">
                        <span className="min-w-0 flex-1 text-sm font-medium">{f.label}</span>
                        {toggle && control}
                      </div>
                      <p className="text-[13px] leading-5 text-muted">{f.description}</p>
                      {!toggle && <div className="mt-auto pt-1">{control}</div>}
                      <div className={cn('flex min-h-7 items-center gap-2 text-xs', toggle && 'mt-auto')}>
                        {overridden ? (
                          <>
                            <Badge tone="brand">Override</Badge>
                            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setOverride(def.id, f.key, undefined)}><RotateCcw />Reset</Button>
                          </>
                        ) : (
                          <span className="text-faint">{f.globalKey ? 'Follows global setting' : 'Default'}</span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
