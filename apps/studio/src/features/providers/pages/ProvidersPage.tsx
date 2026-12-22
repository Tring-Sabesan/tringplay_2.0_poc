import { AlertTriangle, Check, CheckCircle2, KeyRound, PlaySquare, Server, type LucideIcon } from 'lucide-react'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { useIssues } from '@/features/clients/hooks/useIssues'
import { ErrorSummary, SchemaForm } from '@/features/configuration/components/SchemaForm'
import { LAMBDA_FIELDS, PROVIDERS, type ProviderDef } from '@/features/configuration/schemas/providerSchemas'
import type { FieldDef } from '@/features/configuration/types'
import { cn } from '@/lib/utils'

/** One group of settings, with whether anything in it still blocks publishing. */
function Block({ icon: Icon, title, hint, fields, children }: { icon: LucideIcon; title: string; hint: string; fields: FieldDef[]; children: React.ReactNode }) {
  const issues = useIssues()
  const keys = new Set(fields.map((f) => f.key))
  const errors = issues.filter((i) => i.severity === 'error' && keys.has(i.key)).length
  return (
    <section className="min-w-0 space-y-4 rounded-2xl p-4 ring-1 ring-border">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-3 text-muted"><Icon className="size-4" /></span>
        <div className="min-w-0 flex-1"><h2 className="text-[15px] font-semibold">{title}</h2><p className="text-[13px] text-muted">{hint}</p></div>
        {errors > 0
          ? <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-danger-tint px-2.5 py-1 text-xs font-medium text-danger-fg"><AlertTriangle className="size-3" />{errors} missing</span>
          : <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-success-tint px-2.5 py-1 text-xs font-medium text-success"><CheckCircle2 className="size-3" />Complete</span>}
      </div>
      {children}
    </section>
  )
}

function Picker({ kind, title, icon, settingKey }: { kind: ProviderDef['kind']; title: string; icon: LucideIcon; settingKey: string }) {
  const value = useBuilderStore((s) => s.config?.settings[settingKey])
  const issues = useIssues()
  const defs = PROVIDERS.filter((p) => p.kind === kind)
  const fields = defs.flatMap((p) => p.fields)
  return (
    <Block icon={icon} title={title} hint="Other providers’ values are kept if you switch back." fields={defs.find((p) => p.id === value)?.fields ?? []}>
      <div role="radiogroup" aria-label={title} className="flex flex-wrap gap-2">
        {defs.map((p) => {
          const on = value === p.id
          return (
            <button key={p.id} role="radio" aria-checked={on} onClick={() => useBuilderStore.getState().setSetting(settingKey, p.id)} className={cn('flex h-9 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 text-[13px] font-medium transition-colors', on ? 'bg-brand-tint text-fg ring-1 ring-brand/50' : 'bg-surface-2 text-muted hover:bg-surface-3 hover:text-fg')}>
              {on && <Check className="size-3.5 text-brand" />}
              {p.label}
            </button>
          )
        })}
      </div>
      <SchemaForm cards fields={fields} showAdvanced issues={issues} />
    </Block>
  )
}

export default function ProvidersPage() {
  const issues = useIssues()
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1600px] animate-fade-in space-y-4 px-6 pb-16 pt-5">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em]">Provider Configuration</h1>
          <p className="text-[13px] text-muted">Choose who serves video and who signs viewers in, then fill in that provider’s details.</p>
        </div>
        <ErrorSummary fields={[...PROVIDERS.flatMap((p) => p.fields), ...LAMBDA_FIELDS]} issues={issues} />
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <Picker kind="media" title="Media provider" icon={PlaySquare} settingKey="common.media_provider" />
          <Picker kind="auth" title="Authentication provider" icon={KeyRound} settingKey="common.authentication_type" />
        </div>
        <Block icon={Server} title="Delivery endpoints" hint="Services the apps call for content delivery." fields={LAMBDA_FIELDS}>
          <SchemaForm cards fields={LAMBDA_FIELDS.map((f) => ({ ...f, section: undefined }))} showAdvanced issues={issues} />
        </Block>
      </div>
    </div>
  )
}
