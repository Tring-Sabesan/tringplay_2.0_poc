import { AlertTriangle, Info } from 'lucide-react'
import { useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { SectionLabel } from '@/components/common/PageBody'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { cn } from '@/lib/utils'
import { FIELD_MAP, fieldSelected, isActive, rootBlocker, settingOrDefault } from '../schemas'
import { PLATFORM_DEFS } from '../schemas/platformSchema'
import type { FieldDef, Issue, SettingValue } from '../types'
import { enabledPlatformIds } from '../validators/validate'

function Control({ f, value, onChange }: { f: FieldDef; value: SettingValue; onChange: (v: SettingValue) => void }) {
  const languages = useBuilderStore((s) => s.config?.settings['common.supported_languages'])
  switch (f.control) {
    case 'switch':
      return <Switch label={f.label} checked={value === true} onChange={onChange} />
    case 'number':
      return <Input type="number" aria-label={f.label} className="w-28" min={f.min} max={f.max} value={typeof value === 'number' ? value : ''} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />
    case 'select':
      return <Select label={f.label} className="w-full max-w-[360px]" value={String(value ?? '')} options={f.options ?? []} onChange={onChange} />
    case 'color':
      return <input type="color" aria-label={f.label} value={String(value)} onChange={(e) => onChange(e.target.value)} className="bg-surface-2 size-8 cursor-pointer rounded-md p-0.5" />
    case 'list':
      return (
        <Input
          aria-label={f.label}
          className="w-full max-w-[360px]"
          placeholder="a, b, c"
          value={Array.isArray(value) ? value.join(', ') : ''}
          onChange={(e) =>
            onChange(
              e.target.value
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean)
            )
          }
        />
      )
    case 'localized': {
      const map = (value && typeof value === 'object' && !Array.isArray(value) ? value : {}) as Record<string, string>
      return (
        <div className="space-y-1.5">
          {(Array.isArray(languages) ? languages : []).map((l) => (
            <div key={l} className="flex items-center gap-2">
              <span className="w-8 font-mono text-xs text-muted uppercase">{l}</span>
              <Input aria-label={`${f.label} ${l}`} className="w-full max-w-[360px]" placeholder="https://" value={map[l] ?? ''} onChange={(e) => onChange({ ...map, [l]: e.target.value })} />
            </div>
          ))}
        </div>
      )
    }
    case 'textarea':
      return <Textarea rows={3} aria-label={f.label} className="w-full max-w-[360px]" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
    default:
      return <Input aria-label={f.label} className="w-full max-w-[360px]" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
  }
}

function Row({ f, issues, card, extra }: { f: FieldDef; issues: Issue[]; card?: boolean; extra?: React.ReactNode }) {
  const settings = useBuilderStore((s) => s.config?.settings)
  const config = useBuilderStore((s) => s.config)
  const setSetting = useBuilderStore.getState().setSetting
  if (!settings || !config) return null
  const active = isActive(f, settings),
    blocker = rootBlocker(f, settings)
  const value = settingOrDefault(settings, f.key)
  const enabled = enabledPlatformIds(config)
  const unsupported = f.platforms ? enabled.filter((p) => !f.platforms?.includes(p)) : []
  const label = (id: string) => PLATFORM_DEFS.find((p) => p.id === id)?.label ?? id
  const errs = issues.filter((i) => i.severity === 'error')
  const toggle = f.control === 'switch'
  const messages = issues.map((i, n) => (
    <p key={n} role={i.severity === 'error' ? 'alert' : undefined} className={cn('flex items-center gap-1.5 text-[13px]', i.severity === 'error' ? 'text-danger-fg' : 'text-warning')}>
      <AlertTriangle className="size-3.5 shrink-0" />
      {i.message}
    </p>
  ))
  const notes = (
    <>
      {!active && blocker && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-warning">
          <Info className="size-3.5 shrink-0" />
          {card ? `Needs “${blocker.label}”` : `Requires “${blocker.label}” to be on. Value is preserved.`}
        </p>
      )}
      {f.platforms && (
        <p className="text-faint mt-1.5 text-xs">
          Supported on: {f.platforms.map(label).join(', ')}
          {unsupported.length > 0 && <span className="text-warning"> · not on {unsupported.map(label).join(', ')}</span>}
        </p>
      )}
    </>
  )
  if (card)
    return (
      <div
        id={`field-${f.key}`}
        className={cn('flex scroll-mt-24 flex-col gap-2 rounded-xl bg-surface-2 p-4 ring-1 ring-transparent transition', !active && 'opacity-60', toggle && value === true && active && 'ring-brand/35', errs.length > 0 && 'ring-danger [&_input]:shadow-[inset_0_0_0_1px_var(--color-danger)]')}
      >
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 text-sm font-medium">
            {f.label}
            {f.required && <span className="text-danger-fg" title="Required">*</span>}
            {f.kind === 'visibility' && <Badge>UI only</Badge>}
            {f.advanced && <Badge>Advanced</Badge>}
          </div>
          {toggle && <Control f={f} value={value} onChange={(v) => setSetting(f.key, v)} />}
        </div>
        <div>
          <p className="text-[13px] leading-5 text-muted">{f.description}</p>
          {notes}
        </div>
        {!toggle && <div className="mt-auto pt-1 [&_[role=combobox]]:max-w-none [&_input:not([type=color])]:max-w-none [&_textarea]:max-w-none"><Control f={f} value={value} onChange={(v) => setSetting(f.key, v)} /></div>}
        {messages}
        {extra}
      </div>
    )
  return (
    <div id={`field-${f.key}`} className={cn('flex scroll-mt-24 flex-wrap gap-x-10 gap-y-3 py-1 transition-opacity', !active && 'opacity-60')}>
      <div className="max-w-[280px] min-w-0 flex-1 basis-[220px]">
        <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
          {f.label}
          {f.required && (
            <span className="text-danger-fg" title="Required">
              *
            </span>
          )}
          {f.kind && <Badge tone={f.kind === 'visibility' ? 'neutral' : 'brand'}>{f.kind === 'visibility' ? 'UI visibility' : 'Capability'}</Badge>}
          {f.advanced && <Badge>Advanced</Badge>}
        </div>
        <p className="mt-1 text-[13px] leading-5 text-muted">{f.description}</p>
        {notes}
      </div>
      <div className={cn('flex min-w-0 basis-[320px] flex-col gap-2', errs.length > 0 && '[&_input]:shadow-[inset_0_0_0_1px_var(--color-danger)]', f.control === 'switch' ? 'flex-none justify-center' : 'flex-[999]')}>
        <Control f={f} value={value} onChange={(v) => setSetting(f.key, v)} />
        {messages}
      </div>
    </div>
  )
}

/** Summary of blocking errors for the fields on a page, linking to each field. */
export function ErrorSummary({ fields, issues }: { fields: FieldDef[]; issues: Issue[] }) {
  const keys = new Set(fields.map((f) => f.key))
  const errs = issues.filter((i) => i.severity === 'error' && keys.has(i.key))
  if (!errs.length) return null
  const go = (key: string) => {
    const el = document.getElementById(`field-${key}`)
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    el?.querySelector<HTMLElement>('input, textarea, button, select, [role=combobox]')?.focus({
      preventScroll: true
    })
  }
  return (
    <div role="alert" className="bg-danger-tint flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[10px] px-4 py-3.5">
      <AlertTriangle className="text-danger-fg size-4 shrink-0" />
      <span className="min-w-[240px] flex-1 text-sm">
        {errs.length} {errs.length === 1 ? 'field needs' : 'fields need'} attention before this can be published.
      </span>
      {errs.map((i, n) => (
        <button key={n} type="button" onClick={() => go(i.key)} className="text-brand hover:text-brand-hover text-[13px] font-medium">
          {FIELD_MAP[i.key]?.label ?? i.key}
        </button>
      ))}
    </div>
  )
}

export function SchemaForm({ fields, query = '', showAdvanced, issues, cards, extra }: { fields: FieldDef[]; query?: string; showAdvanced: boolean; issues: Issue[]; cards?: boolean; extra?: (f: FieldDef) => React.ReactNode }) {
  const settings = useBuilderStore((s) => s.config?.settings)
  const sections = useMemo(() => {
    if (!settings) return []
    const q = query.trim().toLowerCase()
    const visible = fields.filter((f) => fieldSelected(f, settings) && (showAdvanced || !f.advanced || !!q) && (!q || `${f.label} ${f.description} ${f.key}`.toLowerCase().includes(q)))
    const map = new Map<string, FieldDef[]>()
    for (const f of visible) map.set(f.section ?? '', [...(map.get(f.section ?? '') ?? []), f])
    return [...map.entries()]
  }, [fields, settings, query, showAdvanced])
  if (!settings) return null
  if (!sections.length) return <div className="bg-surface-2 rounded-xl p-10 text-center text-sm text-muted">No settings match.</div>
  return (
    <div className={cards ? 'space-y-7' : 'space-y-14'}>
      {sections.map(([name, list]) => {
        const switches = list.filter((f) => f.control === 'switch')
        const on = switches.filter((f) => settingOrDefault(settings, f.key) === true).length
        return (
          <section key={name} className={cards ? 'space-y-3' : 'space-y-6'}>
            {name && (cards
              ? <h2 className="flex items-baseline gap-2 text-sm font-semibold">{name}{switches.length > 1 && <span className="text-xs font-normal text-faint">{on} of {switches.length} on</span>}</h2>
              : <SectionLabel>{name}</SectionLabel>)}
            <div className={cards ? 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-3' : 'space-y-6'}>
              {list.map((f) => (
                <Row key={f.key} f={f} issues={issues.filter((i) => i.key === f.key)} card={cards} extra={extra?.(f)} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
export { FIELD_MAP }
