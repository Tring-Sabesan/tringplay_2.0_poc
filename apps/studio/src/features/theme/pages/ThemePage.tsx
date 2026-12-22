import { useRef, useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ChevronDown, ImagePlus, Trash2, X } from 'lucide-react'
import { ClientAvatar } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tooltip } from '@/components/ui/tooltip'
import { ColorField, Field, SelectField, Slider, Toggle } from '@/features/visual-builder/components/controls'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { PreviewStage } from '@/features/preview/PreviewStage'
import { clientService } from '@/features/clients/services/clientService'
import type { PageKey, ShadowLevel, ThemeConfig } from '@/features/visual-builder/types/config'
import { BUILTIN_PRESETS, usePresetStore, type ThemePreset } from '../store/presetStore'
import { toast } from '@/stores/toastStore'
import { cn } from '@/lib/utils'

const FONTS = ['Inter', 'Poppins', 'Montserrat', 'Roboto', 'Playfair Display', 'Merriweather', 'Georgia', 'system-ui'] as const
const SHADOWS: readonly ShadowLevel[] = ['none', 'soft', 'medium', 'strong']
const BRAND: [keyof ThemeConfig, string][] = [['primary', 'Primary'], ['secondary', 'Secondary'], ['accent', 'Accent']]
const SURFACE: [keyof ThemeConfig, string][] = [['background', 'Background'], ['surface', 'Surface'], ['border', 'Border'], ['text', 'Text'], ['textMuted', 'Muted text']]
const BUTTON: [keyof ThemeConfig, string][] = [['buttonBg', 'Button'], ['buttonText', 'Button text']]
const STATE: [keyof ThemeConfig, string][] = [['success', 'Success'], ['warning', 'Warning'], ['error', 'Error']]

/** Collapsible inspector group: heading + whitespace, no dividers. */
function Group({ title, children, defaultOpen = true }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-1.5 rounded-md px-2 py-1 text-left text-[15px] font-semibold leading-[22px] transition-colors hover:bg-surface-2">
        <ChevronDown className={cn('size-4 text-faint transition-transform duration-200', !open && '-rotate-90')} />{title}
      </button>
      <div className={cn('grid transition-[grid-template-rows] duration-200 ease-out', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden"><div className="space-y-4 pb-1 pt-4">{children}</div></div>
      </div>
    </section>
  )
}

function Swatch({ p, active, onApply, onRemove }: { p: ThemePreset; active: boolean; onApply: () => void; onRemove?: () => void }) {
  const t = p.theme
  return (
    <div className="group relative">
      <button onClick={onApply} aria-pressed={active} className={cn('w-full overflow-hidden rounded-[10px] bg-surface-2 text-left transition-[background-color,box-shadow] duration-150 active:scale-[.98]', active ? 'shadow-[0_0_0_1.5px_var(--brand)]' : 'hover:bg-surface-3')}>
        <div className="flex h-9 items-end gap-1 p-1.5" style={{ background: t.background ?? '#0b0b10' }}>
          <i className="h-full w-3 rounded-sm" style={{ background: t.primary }} /><i className="h-2/3 w-6 rounded-sm" style={{ background: t.surface ?? '#16161d' }} /><i className="h-1/3 w-4 rounded-sm" style={{ background: t.text ?? '#fff', opacity: 0.8 }} />
        </div>
        <div className="flex items-center justify-between px-2.5 py-2 text-xs font-medium">{p.name}{active && <Check className="size-3.5 text-brand" />}</div>
      </button>
      {onRemove && <Tooltip content="Delete preset"><button aria-label={`Delete ${p.name}`} onClick={onRemove} className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-md bg-black/60 text-white opacity-0 transition-opacity hover:bg-danger group-hover:opacity-100"><Trash2 className="size-3" /></button></Tooltip>}
    </div>
  )
}

function BrandAssets() {
  const { clientId = '' } = useParams()
  const qc = useQueryClient()
  const { data: client } = useQuery({ queryKey: ['client', clientId], queryFn: () => clientService.get(clientId) })
  const file = useRef<HTMLInputElement>(null)
  if (!client) return null
  const set = async (logo: string | null) => {
    await clientService.update(client.id, { logo })
    await Promise.all(['client', 'clients'].map((k) => qc.invalidateQueries({ queryKey: [k] })))
    toast(logo ? 'Logo updated' : 'Logo removed', 'info')
  }
  const onFile = (f?: File) => {
    if (!f) return
    if (f.size > 1_500_000) return toast('Logo must be under 1.5 MB', 'error')
    const r = new FileReader(); r.onload = () => void set(String(r.result)); r.readAsDataURL(f)
  }
  return (
    <div className="flex items-center gap-3">
      <ClientAvatar size={44} name={client.name} color={client.color} logo={client.logo} className="rounded-lg" />
      <div className="min-w-0 flex-1"><div className="text-[13px] font-medium leading-5">Client logo</div><div className="text-xs text-muted">PNG, JPG or SVG · up to 1.5 MB</div></div>
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} />
      <Button onClick={() => file.current?.click()}><ImagePlus />{client.logo ? 'Replace' : 'Upload'}</Button>
      {client.logo && <Tooltip content="Remove logo"><Button size="icon-sm" variant="ghost" aria-label="Remove logo" onClick={() => void set(null)}><X /></Button></Tooltip>}
    </div>
  )
}

export default function ThemePage() {
  const config = useBuilderStore((s) => s.config)
  const { patchTheme } = useBuilderStore.getState()
  const custom = usePresetStore((s) => s.custom)
  const { add, remove } = usePresetStore.getState()
  const [page, setPage] = useState<PageKey>('home')
  const [name, setName] = useState('')
  if (!config) return null
  const t = config.theme
  const colors = (list: [keyof ThemeConfig, string][]) => list.map(([k, label]) => <ColorField key={k} label={label} value={String(t[k])} onChange={(v) => patchTheme({ [k]: v })} />)
  const isActive = (p: ThemePreset) => Object.entries(p.theme).every(([k, v]) => t[k as keyof ThemeConfig] === v)

  return (
    <div className="flex h-full min-h-0">
      <aside className="w-[368px] shrink-0 space-y-10 overflow-y-auto bg-surface px-6 pb-16 pt-8">
        <div><h1 className="text-2xl font-semibold leading-8 tracking-[-0.02em]">Theme & Branding</h1><p className="mt-1.5 text-sm leading-[22px] text-muted">Changes appear in the preview instantly.</p></div>

        <Group title="Presets">
          <div className="grid grid-cols-2 gap-2">
            {[...BUILTIN_PRESETS, ...custom].map((p) => <Swatch key={p.id} p={p} active={isActive(p)} onApply={() => { patchTheme(p.theme); toast(`Applied “${p.name}”`, 'info') }} onRemove={p.builtin ? undefined : () => remove(p.id)} />)}
          </div>
          <form className="flex gap-2 pt-1" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { add(name.trim(), t); setName(''); toast('Preset saved') } }}>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Save current as preset…" className="min-w-0 flex-1" aria-label="Preset name" />
            <Button type="submit" variant="primary" disabled={!name.trim()}>Save</Button>
          </form>
        </Group>
        <Group title="Branding"><BrandAssets /></Group>
        <Group title="Brand colors">{colors(BRAND)}</Group>
        <Group title="Surfaces & text">
          {colors(SURFACE)}
          <Field label="Neutral palette"><div className="flex gap-1.5">{t.neutral.map((c, i) => <input key={i} type="color" aria-label={`Neutral ${i + 1}`} value={c} onChange={(e) => patchTheme({ neutral: t.neutral.map((x, j) => (j === i ? e.target.value : x)) })} className="size-8 cursor-pointer rounded-md bg-transparent" />)}</div></Field>
        </Group>
        <Group title="Buttons" defaultOpen={false}>
          {colors(BUTTON)}
          <Toggle label="Button gradient" hint="Blends button color into secondary" checked={t.buttonGradient} onChange={(buttonGradient) => patchTheme({ buttonGradient })} />
        </Group>
        <Group title="Typography" defaultOpen={false}>
          <SelectField label="Heading font" value={t.headingFont as typeof FONTS[number]} options={FONTS} onChange={(headingFont) => patchTheme({ headingFont })} />
          <SelectField label="Body font" value={t.bodyFont as typeof FONTS[number]} options={FONTS} onChange={(bodyFont) => patchTheme({ bodyFont })} />
          <Slider label="Font size" value={t.fontSize} min={11} max={20} unit="px" onChange={(fontSize) => patchTheme({ fontSize })} />
          <Slider label="Font weight" value={t.fontWeight} min={300} max={700} step={100} onChange={(fontWeight) => patchTheme({ fontWeight })} />
          <Slider label="Line height" value={t.lineHeight} min={1} max={2} step={0.05} onChange={(lineHeight) => patchTheme({ lineHeight })} />
          <Slider label="Letter spacing" value={t.letterSpacing} min={-0.05} max={0.2} step={0.005} unit="em" onChange={(letterSpacing) => patchTheme({ letterSpacing })} />
        </Group>
        <Group title="Cards & shape" defaultOpen={false}>
          <Slider label="Border radius" value={t.radius} min={0} max={28} unit="px" onChange={(radius) => patchTheme({ radius })} />
          <SelectField label="Shadows" value={t.shadow} options={SHADOWS} onChange={(shadow) => patchTheme({ shadow })} />
          <Slider label="Image overlay" value={t.overlayOpacity} min={0} max={100} unit="%" onChange={(overlayOpacity) => patchTheme({ overlayOpacity })} />
          <Slider label="Component spacing" value={t.spacing} min={4} max={32} unit="px" onChange={(spacing) => patchTheme({ spacing })} />
          <Toggle label="Card gradient" hint="Darkens the bottom of card art" checked={t.cardGradient} onChange={(cardGradient) => patchTheme({ cardGradient })} />
        </Group>
        <Group title="Status colors" defaultOpen={false}>{colors(STATE)}</Group>
      </aside>
      <PreviewStage config={config} page={page} onPageChange={setPage} />
    </div>
  )
}
