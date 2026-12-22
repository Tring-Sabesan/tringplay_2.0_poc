import { useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SearchInput } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useIssues } from '@/features/clients/hooks/useIssues'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { cn } from '@/lib/utils'
import { ErrorSummary, SchemaForm } from '../components/SchemaForm'
import { settingOrDefault } from '../schemas'
import { FEATURE_FIELDS, FEATURE_GROUPS } from '../schemas/featureSchema'
import type { FieldDef } from '../types'

/** The general flags that unlock a tab of further settings. */
const UNLOCKS: Record<string, string> = {
  'feature_flags.is_advertising_enabled': 'advertising',
  'feature_flags.is_subscription_enabled': 'subscription',
  'feature_flags.is_drm_enabled': 'drm',
  'feature_flags.is_analytics_enabled': 'analytics',
  'feature_flags.is_epg_enabled': 'epg'
}

export default function FeaturesPage() {
  const [group, setGroup] = useState<string>('flags')
  const [q, setQ] = useState('')
  const [adv, setAdv] = useState(false)
  const issues = useIssues()
  const settings = useBuilderStore((s) => s.config?.settings)
  const fields = q ? FEATURE_FIELDS : FEATURE_FIELDS.filter((f) => f.group === group)
  const show = (id: string) => {
    setGroup(id)
    setQ('')
  }
  // A tab whose master switch is off says so once, with the switch at hand.
  const master = !q ? Object.keys(UNLOCKS).find((k) => UNLOCKS[k] === group) : undefined
  const off = !!master && !!settings && settingOrDefault(settings, master) !== true
  const name = FEATURE_GROUPS.find((g) => g.id === group)?.label
  const configure = (f: FieldDef) => {
    const target = UNLOCKS[f.key]
    if (!target || !settings || settingOrDefault(settings, f.key) !== true) return null
    return (
      <button type="button" onClick={() => show(target)} className="mt-auto flex items-center gap-1 self-start pt-1 text-[13px] font-medium text-brand hover:text-brand-hover">
        Configure<ArrowRight className="size-3.5" />
      </button>
    )
  }
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1600px] animate-fade-in px-6 pb-16">
        <div className="sticky top-0 z-10 -mx-6 space-y-3 bg-surface px-6 pb-3 pt-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="mr-auto min-w-0">
              <h1 className="text-xl font-semibold tracking-[-0.02em]">Feature Management</h1>
              <p className="text-[13px] text-muted">Turning a feature off does not hide its buttons; hiding a button (“UI only”) does not disable the feature.</p>
            </div>
            <label className="flex items-center gap-2 text-[13px] font-medium text-muted">
              Show advanced
              <Switch label="Show advanced" checked={adv} onChange={setAdv} />
            </label>
            <SearchInput className="w-64" icon={<Search />} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search all features" aria-label="Search all features" />
          </div>
          <nav aria-label="Feature groups" className="flex gap-1 overflow-x-auto">
            {FEATURE_GROUPS.map((g) => {
              const n = issues.filter((i) => i.group === g.id).length
              const on = !q && group === g.id
              return (
                <button
                  key={g.id}
                  onClick={() => show(g.id)}
                  aria-current={on ? 'page' : undefined}
                  className={cn('flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-medium transition-colors', on ? 'bg-fg text-bg' : 'bg-surface-2 text-muted hover:bg-surface-3 hover:text-fg')}
                >
                  {g.label}
                  {n > 0 && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-warning-tint px-1 text-[11px] text-warning">{n}</span>}
                </button>
              )
            })}
          </nav>
        </div>
        <div className="space-y-4 pt-2">
          <ErrorSummary fields={FEATURE_FIELDS} issues={issues} />
          {off && master && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-warning-tint px-4 py-3 text-sm">
              <span className="min-w-0 flex-1">{name} is off, so these settings are not used. Their values are kept.</span>
              <Button size="sm" variant="primary" onClick={() => useBuilderStore.getState().setSetting(master, true)}>Turn on {name}</Button>
            </div>
          )}
          <SchemaForm cards extra={configure} fields={fields} query={q} showAdvanced={adv} issues={issues} />
        </div>
      </div>
    </div>
  )
}
