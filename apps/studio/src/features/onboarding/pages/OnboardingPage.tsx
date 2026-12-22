import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Baby, ArrowLeft, ArrowRight, Check, Clapperboard, Film, GraduationCap, ImagePlus, LayoutGrid, Music, Newspaper, Pencil, Sparkles, Trophy, Tv, type LucideIcon } from 'lucide-react'
import { z } from 'zod'
import { AUTH_PROVIDERS, CATEGORIES, EXTRA_PROVIDERS, MEDIA_PROVIDERS, PLATFORMS, type Category } from '@/constants/catalog'
import { clientService } from '@/features/clients/services/clientService'
import type { Client, NewClient } from '@/features/clients/types/client'
import { Modal } from '@/components/common/Modal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { useTemplateStore } from '@/features/templates/store/templateStore'
import { recommendFor } from '@/features/templates/data/templates'
import { TemplateCard, TemplatePreview } from '@/features/templates/components/TemplateCard'
import type { Template } from '@/features/templates/types'
import { FEATURE_FIELDS } from '@/features/configuration/schemas/featureSchema'
import { initialSettings } from '@/features/visual-builder/data/defaultConfig'

const basicSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  id: z.string().regex(/^[a-z0-9-]{3,}$/, 'Lowercase letters, numbers, dashes (min 3)'),
  website: z.union([z.literal(''), z.string().url('Enter a valid URL')]),
  contactEmail: z.union([z.literal(''), z.string().email('Enter a valid email')]),
  platforms: z.array(z.string()).min(1, 'Select at least one platform'),
})
const STEPS = [
  { title: 'Basics', hint: 'Name, ID and platforms' }, { title: 'Category', hint: 'What kind of service' }, { title: 'Template', hint: 'Starting layout' },
  { title: 'Providers', hint: 'Media, auth and add-ons' }, { title: 'Features', hint: 'Capabilities to enable' }, { title: 'Review', hint: 'Confirm and create' },
]
const ICONS: Record<Category, LucideIcon> = { Entertainment: Clapperboard, Kids: Baby, News: Newspaper, Sports: Trophy, Movies: Film, 'TV & Live Television': Tv, Education: GraduationCap, Music, 'Religious / Spiritual': Sparkles, 'General Entertainment': LayoutGrid }
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function Option({ on, onClick, title, hint, icon: Icon, multi }: { on: boolean; onClick: () => void; title: string; hint?: string; icon?: LucideIcon; multi?: boolean }) {
  return (
    <button type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={on} onClick={onClick} className={cn('group flex items-center gap-3.5 rounded-[10px] p-4 text-left transition-colors duration-150', on ? 'bg-brand-tint shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--brand)_45%,transparent)]' : 'bg-surface-2 hover:bg-surface-3')}>
      {Icon && <span className={cn('grid size-8 shrink-0 place-items-center rounded-md transition-colors', on ? 'bg-brand text-brand-fg' : 'bg-surface-3 text-muted group-hover:bg-surface-2')}><Icon className="size-4" /></span>}
      <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{title}</span>{hint && <span className="block text-[13px] text-muted">{hint}</span>}</span>
      <span className={cn('grid size-4 shrink-0 place-items-center transition-all', multi ? 'rounded' : 'rounded-full', on ? 'bg-brand text-brand-fg' : 'shadow-[inset_0_0_0_1.5px_var(--border-strong)]')}>{on && <Check className="size-3" strokeWidth={3} />}</span>
    </button>
  )
}

const Review = ({ title, onEdit, children, className }: { title: string; onEdit: () => void; children: React.ReactNode; className?: string }) => (
  <div className={cn('min-w-0 rounded-xl bg-surface-2 p-4', className)}>
    <div className="mb-2 flex items-center justify-between gap-3"><h3 className="text-[13px] text-muted">{title}</h3><Button variant="ghost" size="icon-sm" aria-label={`Edit ${title}`} onClick={onEdit}><Pencil /></Button></div>
    <div className="text-sm">{children}</div>
  </div>
)

const Group = ({ title, optional, children }: { title: string; optional?: boolean; children: React.ReactNode }) => (
  <div><div className="mb-2 text-sm font-semibold">{title}{optional && <span className="ml-2 text-[13px] font-normal text-faint">Optional</span>}</div>{children}</div>
)

const Fact = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-3 py-2 text-[13px]"><dt className="text-faint">{label}</dt><dd className="min-w-0 text-right font-medium">{children}</dd></div>
)

export default function OnboardingPage() {
  const navigate = useNavigate(); const qc = useQueryClient()
  const [step, setStep] = useState(0)
  const [idTouched, setIdTouched] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [preview, setPreview] = useState<Template | null>(null)
  const [d, setD] = useState<NewClient>({ id: '', name: '', logo: null, description: '', website: '', contactEmail: '', platforms: ['Web'], category: 'Entertainment', mediaProvider: 'jwplayer', authProvider: 'inplayer', extraProviders: [], templateId: null })
  const set = <K extends keyof NewClient>(k: K, v: NewClient[K]) => setD((p) => ({ ...p, [k]: v }))
  const toggle = (k: 'platforms' | 'extraProviders', v: string) => set(k, d[k].includes(v) ? d[k].filter((x) => x !== v) : [...d[k], v])

  const create = useMutation({ mutationFn: clientService.create, onSuccess: () => { qc.invalidateQueries({ queryKey: ['clients'] }); navigate('/clients') } })
  const custom = useTemplateStore((s) => s.custom)
  const all = useMemo(() => useTemplateStore.getState().all(), [custom]) // eslint-disable-line
  const rec = recommendFor(d.category, all)
  const templateName = d.templateId === 'blank' ? 'Blank' : all.find((t) => t.id === d.templateId)?.name

  // Feature defaults depend on the providers picked; user overrides win.
  const flags = FEATURE_FIELDS.filter((f) => f.group === 'flags')
  const base = useMemo(() => initialSettings({ ...d, features: undefined } as Client), [d])
  const flagOn = (key: string) => (d.features?.[key] ?? base[key]) === true
  const sections = [...new Set(flags.map((f) => f.section ?? 'General'))]
  const enabled = flags.filter((f) => flagOn(f.key))

  const next = () => {
    if (step === 0) {
      const r = basicSchema.safeParse(d)
      if (!r.success) { setErrors(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]))); return }
      setErrors({})
    }
    setStep(step + 1)
  }
  const onLogo = (f?: File) => { if (!f) return; const r = new FileReader(); r.onload = () => set('logo', String(r.result)); r.readAsDataURL(f) }
  const submit = () => create.mutate({ ...d, features: Object.fromEntries(flags.map((f) => [f.key, flagOn(f.key)])) })
  const canContinue = step !== 2 || !!d.templateId
  const last = step === STEPS.length - 1
  const label = (id: string) => [...MEDIA_PROVIDERS, ...AUTH_PROVIDERS, ...Object.values(EXTRA_PROVIDERS).flat()].find((p) => p.id === id)?.label ?? id

  return (
    <div className="flex h-full flex-col">
      <header className="shrink-0 border-b border-border px-6 pb-3 pt-4">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-3">
          <div className="mr-auto min-w-0">
            <button onClick={() => navigate('/clients')} className="flex items-center gap-1.5 text-xs text-faint transition-colors hover:text-fg"><ArrowLeft className="size-3" />Clients</button>
            <h1 className="truncate text-xl font-semibold tracking-[-0.02em]">Onboard client</h1>
          </div>
          <ol className="flex max-w-full items-center gap-1 overflow-x-auto">
            {STEPS.map((s, i) => {
              const done = i < step, cur = i === step
              return (
                <li key={s.title} className="flex items-center gap-1">
                  {i > 0 && <span aria-hidden className={cn('h-px w-4', i <= step ? 'bg-success' : 'bg-border-strong')} />}
                  <button disabled={i > step} onClick={() => setStep(i)} aria-current={cur ? 'step' : undefined} aria-label={s.title} className={cn('flex h-8 items-center gap-2 whitespace-nowrap rounded-full pl-1 pr-3 text-[13px] disabled:cursor-default', cur ? 'bg-surface-3 font-semibold text-fg' : 'text-muted')}>
                    <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold', done ? 'bg-success-tint text-success' : cur ? 'bg-brand text-brand-fg' : 'bg-surface-3 text-faint')}>{done ? <Check className="size-3.5" strokeWidth={2.5} /> : i + 1}</span>
                    <span className={cn(!cur && 'max-md:hidden')}>{s.title}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
        <div className="mx-auto flex max-w-[1400px] items-start gap-6">
          <section className="min-w-0 flex-1">
            <div key={step} className="animate-fade-in space-y-4">
              <div><h2 className="text-lg font-semibold">{STEPS[step].title}</h2><p className="text-[13px] text-muted">{STEPS[step].hint}.</p></div>
            {step === 0 && <div className="grid items-start gap-x-4 gap-y-5 sm:grid-cols-2">
              <Field label="Client name" required error={errors.name}><Input autoFocus aria-invalid={!!errors.name} value={d.name} onChange={(e) => { set('name', e.target.value); if (!idTouched) set('id', slug(e.target.value)) }} /></Field>
              <Field label="Client ID" required error={errors.id} hint="Used in URLs and configuration keys."><Input aria-invalid={!!errors.id} value={d.id} onChange={(e) => { setIdTouched(true); set('id', e.target.value) }} /></Field>
              <Field label="Website URL" error={errors.website}><Input placeholder="https://" aria-invalid={!!errors.website} value={d.website} onChange={(e) => set('website', e.target.value)} /></Field>
              <Field label="Contact email" error={errors.contactEmail}><Input aria-invalid={!!errors.contactEmail} value={d.contactEmail} onChange={(e) => set('contactEmail', e.target.value)} /></Field>
              <Field label="Description"><Textarea rows={3} value={d.description} onChange={(e) => set('description', e.target.value)} /></Field>
              <div><div className="mb-2 text-[13px] font-medium">Logo</div>
                <label className="flex h-[76px] cursor-pointer items-center gap-3.5 rounded-[10px] border border-dashed border-border-strong bg-surface-2 p-3 text-[13px] text-muted transition-colors hover:bg-surface-3 hover:text-fg">
                  {d.logo ? <img src={d.logo} alt="" className="size-10 rounded-md object-contain" /> : <span className="grid size-10 place-items-center rounded-md bg-surface-3"><ImagePlus className="size-4" /></span>}
                  <span>{d.logo ? 'Replace logo' : 'Upload a logo'} <span className="text-faint">· PNG, JPG or SVG</span></span>
                  <input type="file" accept="image/*" hidden onChange={(e) => onLogo(e.target.files?.[0])} />
                </label></div>
              <div className="sm:col-span-2"><div className="mb-2 text-[13px] font-medium">Supported platforms <span className="text-danger">*</span></div>
                <div className="flex flex-wrap gap-1.5">{PLATFORMS.map((p) => { const on = d.platforms.includes(p); return <button key={p} type="button" aria-pressed={on} onClick={() => toggle('platforms', p)} className={cn('flex h-[30px] items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors', on ? 'bg-brand-tint text-brand' : 'bg-surface-2 text-muted hover:bg-surface-3 hover:text-fg')}>{on && <Check className="size-3" strokeWidth={3} />}{p}</button> })}</div>
                {errors.platforms && <p className="mt-2 text-xs text-danger-fg">{errors.platforms}</p>}</div>
            </div>}

            {step === 1 && <div role="radiogroup" className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">{CATEGORIES.map((c) => <Option key={c} icon={ICONS[c]} title={c} on={d.category === c} onClick={() => { set('category', c); set('templateId', null) }} />)}</div>}

            {step === 2 && <div className="space-y-4">
              <div className="-mx-2 grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-x-3 gap-y-4">{rec.map((t, i) => <TemplateCard key={t.id} t={t} recommended={i === 0 && t.category === d.category} selected={d.templateId === t.id} onSelect={() => set('templateId', t.id)} onPreview={() => setPreview(t)} />)}</div>
              <Option on={d.templateId === 'blank'} onClick={() => set('templateId', 'blank')} title="Start from blank" hint="An empty home page. Add components in the Visual Builder." icon={LayoutGrid} />
              <p className="text-[13px] text-faint">The client receives its own copy of the template to customize.</p>
            </div>}

            {step === 3 && <div className="grid items-start gap-6 md:grid-cols-2">
              <Group title="Media provider"><div role="radiogroup" className="grid gap-2">{MEDIA_PROVIDERS.map((p) => <Option key={p.id} title={p.label} on={d.mediaProvider === p.id} onClick={() => set('mediaProvider', p.id)} />)}</div></Group>
              <Group title="Authentication provider"><div role="radiogroup" className="grid gap-2">{AUTH_PROVIDERS.map((p) => <Option key={p.id} title={p.label} on={d.authProvider === p.id} onClick={() => set('authProvider', p.id)} />)}</div></Group>
              {Object.entries(EXTRA_PROVIDERS).map(([g, opts]) => <Group key={g} title={g} optional><div className="grid gap-2">{opts.map((p) => <Option multi key={p.id} title={p.label} on={d.extraProviders.includes(p.id)} onClick={() => toggle('extraProviders', p.id)} />)}</div></Group>)}
            </div>}

            {step === 4 && <div className="space-y-6">
              {sections.map((sec) => (
                <Group key={sec} title={sec}>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
                    {flags.filter((f) => (f.section ?? 'General') === sec).map((f) => (
                      <div key={f.key} className={cn('rounded-xl bg-surface-2 p-4 ring-1', flagOn(f.key) ? 'ring-brand/35' : 'ring-transparent')}><div className="flex items-start justify-between gap-3"><div className="text-sm font-medium">{f.label}</div><Switch label={f.label} checked={flagOn(f.key)} onChange={(v) => setD((p) => ({ ...p, features: { ...p.features, [f.key]: v } }))} /></div><p className="mt-1.5 text-[13px] leading-5 text-muted">{f.description}</p></div>
                    ))}
                  </div>
                </Group>
              ))}
              <p className="text-[13px] text-faint">Defaults follow the providers you picked. Everything can be changed later under Features.</p>
            </div>}

            {step === 5 && <div className="grid gap-3 md:grid-cols-2">
              <Review title="Client" onEdit={() => setStep(0)}><div className="font-medium">{d.name}</div><div className="font-mono text-xs text-faint">{d.id}{d.website && ` · ${d.website}`}</div></Review>
              <Review title="Platforms" onEdit={() => setStep(0)}><div className="flex flex-wrap gap-1">{d.platforms.map((p) => <Badge key={p}>{p}</Badge>)}</div></Review>
              <Review title="Category" onEdit={() => setStep(1)}>{d.category}</Review>
              <Review title="Template" onEdit={() => setStep(2)}>{templateName}</Review>
              <Review title="Providers" onEdit={() => setStep(3)}><div className="flex flex-wrap gap-1">{[d.mediaProvider, d.authProvider, ...d.extraProviders].map((p) => <Badge key={p} tone="brand">{label(p)}</Badge>)}</div></Review>
              <Review className="md:col-span-2" title="Features" onEdit={() => setStep(4)}><div className="mb-1.5 text-[13px] text-muted">{enabled.length} of {flags.length} enabled</div><div className="flex flex-wrap gap-1">{enabled.map((f) => <Badge key={f.key}>{f.label}</Badge>)}</div></Review>
            </div>}
            </div>
            {create.error && <div role="alert" className="mt-4 rounded-lg bg-danger-tint px-3 py-2.5 text-[13px] text-danger-fg">{create.error.message}</div>}
          </section>

          {step < 5 && (
            <aside aria-label="Summary" className="sticky top-0 hidden w-72 shrink-0 rounded-2xl bg-surface-2 p-4 xl:block">
              <div className="flex items-center gap-3 border-b border-border pb-3">
                {d.logo ? <img src={d.logo} alt="" className="size-11 shrink-0 rounded-xl bg-bg/50 object-contain p-1" /> : <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-tint text-lg font-bold text-brand">{d.name[0]?.toUpperCase() ?? '?'}</span>}
                <div className="min-w-0"><div className="truncate text-sm font-semibold">{d.name || 'New client'}</div><div className="truncate font-mono text-xs text-faint">{d.id || 'client-id'}</div></div>
              </div>
              <dl className="divide-y divide-border">
                <Fact label="Platforms">{d.platforms.join(', ') || 'None'}</Fact>
                <Fact label="Category">{d.category}</Fact>
                <Fact label="Template">{templateName ?? <span className="text-faint">Not chosen</span>}</Fact>
                <Fact label="Media">{label(d.mediaProvider)}</Fact>
                <Fact label="Sign-in">{label(d.authProvider)}</Fact>
                <Fact label="Features">{enabled.length} of {flags.length}</Fact>
              </dl>
              <p className="pt-3 text-xs text-faint">Nothing is created until the last step.</p>
            </aside>
          )}
        </div>
      </div>

      <footer className="shrink-0 border-t border-border px-6 py-3">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
          <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft />Back</Button>
          <span className="ml-auto text-xs text-faint">{canContinue ? `Step ${step + 1} of ${STEPS.length}` : 'Choose a template to continue'}</span>
          {last ? <Button variant="primary" loading={create.isPending} onClick={submit}>Create client<Check /></Button>
            : <Button variant="primary" disabled={!canContinue} onClick={next}>Continue<ArrowRight /></Button>}
        </div>
      </footer>
      {preview && <Modal title={preview.name} size="lg" onClose={() => setPreview(null)}><TemplatePreview t={preview} /></Modal>}
    </div>
  )
}
