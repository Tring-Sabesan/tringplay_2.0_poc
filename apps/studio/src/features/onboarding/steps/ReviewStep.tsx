import { useId } from 'react'
import { Check, Eye, Globe, LayoutGrid, Mail, Pencil } from 'lucide-react'
import { AUTH_PROVIDERS, EXTRA_PROVIDERS, MEDIA_PROVIDERS } from '@/constants/catalog'
import type { NewClient } from '@/features/clients/types/client'
import type { FieldDef } from '@/features/configuration/types'
import { TemplateThumb } from '@/features/templates/components/TemplateCard'
import type { Template } from '@/features/templates/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Wizard step indexes each card sends the user back to. */
const STEP = { basics: 0, category: 1, template: 2, providers: 3, features: 4 } as const

function Card({ title, meta, onEdit, children, className }: { title: string; meta?: string; onEdit: () => void; children: React.ReactNode; className?: string }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn('min-w-0 rounded-2xl bg-surface-2 p-5', className)}>
      <div className="mb-4 flex items-center gap-2">
        <h3 id={id} className="text-[15px] font-semibold">{title}</h3>
        {meta && <Badge>{meta}</Badge>}
        <Button variant="ghost" size="sm" className="-my-1 -mr-2 ml-auto" aria-label={`Edit ${title.toLowerCase()}`} onClick={onEdit}><Pencil />Edit</Button>
      </div>
      {children}
    </section>
  )
}

function Row({ label, values }: { label: string; values: string[] }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-2.5">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="flex min-w-0 flex-wrap justify-end gap-1.5">
        {values.length ? values.map((v) => <span key={v} className="rounded-md bg-surface-3 px-2.5 py-1 text-[13px] font-medium">{v}</span>) : <span className="py-1 text-[13px] text-faint">Not added</span>}
      </dd>
    </div>
  )
}

interface Props {
  client: NewClient
  template: Template | undefined
  flags: FieldDef[]
  isOn: (key: string) => boolean
  onEdit: (step: number) => void
  onPreview: (t: Template) => void
}

export function ReviewStep({ client, template, flags, isOn, onEdit, onPreview }: Props) {
  const name = (id: string) => [...MEDIA_PROVIDERS, ...AUTH_PROVIDERS].find((p) => p.id === id)?.label ?? id
  const sections = [...new Set(flags.map((f) => f.section ?? 'General'))]
  const total = flags.filter((f) => isOn(f.key)).length

  return (
    <div className="space-y-4">
      <Card title="Client" onEdit={() => onEdit(STEP.basics)}>
        <div className="flex items-start gap-4">
          {client.logo
            ? <img src={client.logo} alt="" className="size-16 shrink-0 rounded-2xl bg-surface-3 object-contain p-1.5" />
            : <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand-tint text-2xl font-semibold text-brand">{client.name[0]?.toUpperCase()}</span>}
          <div className="min-w-0 flex-1">
            <div className="truncate text-xl font-semibold tracking-[-0.02em]">{client.name}</div>
            <div className="truncate font-mono text-xs text-faint">{client.id}</div>
            {client.description && <p className="mt-2 max-w-prose text-[13px] leading-5 text-muted">{client.description}</p>}
            {(client.website || client.contactEmail) && (
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
                {client.website && <span className="flex min-w-0 items-center gap-1.5"><Globe className="size-3.5 shrink-0 text-faint" /><span className="truncate">{client.website}</span></span>}
                {client.contactEmail && <span className="flex min-w-0 items-center gap-1.5"><Mail className="size-3.5 shrink-0 text-faint" /><span className="truncate">{client.contactEmail}</span></span>}
              </div>
            )}
          </div>
        </div>
        <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3 border-t border-border pt-4">
          <div>
            <dt className="mb-1.5 flex items-center gap-1 text-xs text-faint">Category
              <Button variant="ghost" size="icon-sm" className="-my-2" aria-label="Edit category" onClick={() => onEdit(STEP.category)}><Pencil /></Button>
            </dt>
            <dd className="text-sm font-medium">{client.category}</dd>
          </div>
          <div className="min-w-0">
            <dt className="mb-1.5 text-xs text-faint">Platforms</dt>
            <dd className="flex flex-wrap gap-1.5">{client.platforms.map((p) => <Badge key={p}>{p}</Badge>)}</dd>
          </div>
        </dl>
      </Card>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
        <div className="min-w-0 space-y-4">
          <Card title="Providers" onEdit={() => onEdit(STEP.providers)}>
            <dl className="-my-2.5 divide-y divide-border">
              <Row label="Media" values={[name(client.mediaProvider)]} />
              <Row label="Sign-in" values={[name(client.authProvider)]} />
              {Object.entries(EXTRA_PROVIDERS).map(([group, options]) => <Row key={group} label={group} values={options.filter((o) => client.extraProviders.includes(o.id)).map((o) => o.label)} />)}
            </dl>
          </Card>

          <Card title="Features" meta={`${total} of ${flags.length} on`} onEdit={() => onEdit(STEP.features)}>
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {sections.map((section) => {
                const on = flags.filter((f) => (f.section ?? 'General') === section && isOn(f.key))
                return (
                  <div key={section}>
                    <h4 className="mb-2 text-xs text-faint">{section}</h4>
                    {on.length
                      ? <ul className="space-y-1.5">{on.map((f) => <li key={f.key} className="flex items-center gap-2 text-[13px] font-medium"><Check className="size-3.5 shrink-0 text-success" strokeWidth={2.5} />{f.label}</li>)}</ul>
                      : <p className="text-[13px] text-faint">None</p>}
                  </div>
                )
              })}
            </div>
          </Card>
        </div>

        <Card title="Template" onEdit={() => onEdit(STEP.template)} className="lg:sticky lg:top-0">
          {template
            ? <TemplateThumb t={template} />
            : <div className="grid aspect-[1280/800] w-full place-items-center rounded-lg border border-dashed border-border-strong text-faint"><LayoutGrid className="size-6" /></div>}
          <div className="mt-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{template?.name ?? 'Blank'}</div>
              <p className="mt-0.5 text-[13px] leading-5 text-muted">{template?.description ?? 'An empty home page. Add components in the Visual Builder.'}</p>
            </div>
            {template && <Button size="sm" onClick={() => onPreview(template)}><Eye />Preview</Button>}
          </div>
        </Card>
      </div>
    </div>
  )
}
