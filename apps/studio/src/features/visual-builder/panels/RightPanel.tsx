import { useState } from 'react'
import { MousePointerClick, X } from 'lucide-react'
import { Segmented } from '@/components/ui/segmented'
import { Button } from '@/components/ui/button'
import { CardVariantPicker, HeroVariantPicker } from '../components/VariantPicker'
import { ColorField, Field, SelectField, Section, Slider, TextField, Toggle } from '../components/controls'
import { useBuilderStore } from '../store/builderStore'
import { Select } from '@/components/ui/select'
import { contentSections } from '../data/sampleContent'
import { useContentClient } from '../hooks/useContentClient'
import { componentDef, FOOTER_LOOKS, HEADER_LOOKS, LOOK_LABEL, LOOK_OPTIONS } from '../data/components'
import type { Align, CardVariant, DetailsLayout, HeroVariant, InfoPlacement } from '../types/config'

const HERO: readonly HeroVariant[] = ['full', 'split', 'carousel', 'banner', 'minimal']
const CARDS: readonly CardVariant[] = ['landscape', 'portrait', 'square', 'rounded', 'featured', 'live', 'continue', 'compact']
const ALIGN: readonly Align[] = ['left', 'center', 'right']
const LAYOUTS: readonly DetailsLayout[] = ['sidebar', 'stacked', 'backdrop', 'cinematic', 'split', 'editorial']
const PLACE: readonly InfoPlacement[] = ['overlay', 'below']

function Tabs<T extends string>({ tabs, value, onChange }: { tabs: readonly { id: T; label: string }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div role="tablist" className="mx-4 mt-1 flex gap-4 shadow-[inset_0_-1px_0_var(--border)]">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)} className={`relative pb-2.5 text-[13px] transition-colors ${value === t.id ? 'font-medium text-fg' : 'text-muted hover:text-fg'}`}>
          {t.label}<span className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand transition-opacity duration-200 ${value === t.id ? 'opacity-100' : 'opacity-0'}`} />
        </button>
      ))}
    </div>
  )
}
type TabId = 'content' | 'layout' | 'style'
const T3 = [{ id: 'content', label: 'Content' }, { id: 'layout', label: 'Layout' }, { id: 'style', label: 'Style' }] as const
const T2 = [{ id: 'content', label: 'Content' }, { id: 'style', label: 'Style' }] as const

function Inspector() {
  const st = useBuilderStore()
  const { config, selection: sel, page } = st
  const [tab, setTab] = useState<TabId>('content')
  const contentClient = useContentClient(config?.id)
  if (!config) return null

  if (sel?.kind === 'section') {
    const s = config.home.sections.find((x) => x.id === sel.id)
    if (!s) return null
    const p = (patch: Parameters<typeof st.patchSection>[1]) => st.patchSection(s.id, patch)
    if (s.kind === 'block') {
      const def = componentDef(s.component)
      return (
        <>
          <Section title={def.label}>
            <TextField label="Title" value={s.title} placeholder="Uses the content’s own title" onChange={(title) => p({ title })} />
            <Toggle label="Visible" checked={s.visible} onChange={(visible) => p({ visible })} />
            {s.component !== 'hero' && (() => {
              const list = contentSections(contentClient, s.component)
              return list.length > 0 && <Field label="Content" value={contentClient}><Select label="Content" value={s.source ?? ''} options={[{ value: '', label: 'Automatic' }, ...list.map((c) => ({ value: c.id, label: c.title }))]} onChange={(source) => p({ source: source || undefined })} /></Field>
            })()}
            {def.looks.length > 1 && <SelectField label={def.lookLabel} value={s.look} options={def.looks} onChange={(look) => p({ look })} />}
          </Section>
          {def.knobs.length > 0 && <Section title="Looks for this block">
            {def.knobs.map((k) => <SelectField key={k} label={LOOK_LABEL[k]} value={s[k] ?? LOOK_OPTIONS(k)[0]!} options={LOOK_OPTIONS(k)} onChange={(v) => p({ [k]: v })} />)}
          </Section>}
        </>
      )
    }
    return (
      <>
        <Tabs tabs={T3} value={tab} onChange={setTab} />
        {tab === 'content' && <Section title={s.kind === 'hero' ? 'Hero' : 'Content rail'}>
          <TextField label="Title" value={s.title} onChange={(title) => p({ title })} />
          <Toggle label="Visible" checked={s.visible} onChange={(visible) => p({ visible })} />
          {s.kind === 'hero' ? <>
            <Toggle label="Show description" checked={s.showDescription} onChange={(showDescription) => p({ showDescription })} />
            {s.showDescription && <TextField label="Description" multiline value={s.description} onChange={(description) => p({ description })} />}
            <Toggle label="Show buttons" checked={s.showButtons} onChange={(showButtons) => p({ showButtons })} />
            {s.showButtons && <><TextField label="Primary button" value={s.primaryLabel} onChange={(primaryLabel) => p({ primaryLabel })} /><TextField label="Secondary button" value={s.secondaryLabel} onChange={(secondaryLabel) => p({ secondaryLabel })} /></>}
          </> : <>
            <Toggle label="Show title" checked={s.showTitle} onChange={(showTitle) => p({ showTitle })} />
            <Toggle label="Show metadata" checked={s.showMeta} onChange={(showMeta) => p({ showMeta })} />
            <Toggle label="Show badges" checked={s.showBadge} onChange={(showBadge) => p({ showBadge })} />
          </>}
        </Section>}
        {tab === 'layout' && (s.kind === 'hero' ? (
          <Section title="Hero layout">
            <Field label="Variant"><HeroVariantPicker value={s.variant} options={HERO} onChange={(variant) => p({ variant })} /></Field>
            <Field label="Text alignment"><Segmented value={s.align} onChange={(align) => p({ align })} items={ALIGN.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} className="w-full [&>*]:flex-1 [&_button]:w-full" /></Field>
            <Slider label="Height" value={s.height} min={160} max={560} unit="px" onChange={(height) => p({ height })} />
          </Section>
        ) : (
          <Section title="Card layout">
            <Field label="Card variant"><CardVariantPicker value={s.card} options={CARDS} onChange={(card) => p({ card })} /></Field>
            <Slider label="Gap" value={s.gap} min={4} max={32} unit="px" onChange={(gap) => p({ gap })} />
          </Section>
        ))}
        {tab === 'style' && (s.kind === 'hero' ? (
          <Section title="Appearance"><Slider label="Gradient overlay" value={s.overlay} min={0} max={100} unit="%" onChange={(overlay) => p({ overlay })} /></Section>
        ) : (
          <Section title="Appearance">
            <Slider label="Corner radius" value={s.radius} min={0} max={28} unit="px" onChange={(radius) => p({ radius })} />
            <Toggle label="Hover zoom" hint="Cards scale slightly on hover" checked={s.hoverZoom} onChange={(hoverZoom) => p({ hoverZoom })} />
          </Section>
        ))}
      </>
    )
  }

  if (sel?.kind === 'header') {
    const h = config.header
    return (
      <>
        <Tabs tabs={T2} value={tab} onChange={setTab} />
        {tab === 'content' && <Section title="Logo & behaviour"><SelectField label="Header look" value={h.look} options={HEADER_LOOKS} onChange={(look) => st.patchHeader({ look })} /><TextField label="Logo text" value={h.logoText} onChange={(logoText) => st.patchHeader({ logoText })} /><Toggle label="Sticky header" hint="Stays pinned while scrolling" checked={h.sticky} onChange={(sticky) => st.patchHeader({ sticky })} /></Section>}
        {tab === 'style' && <Section title="Appearance"><Slider label="Logo size" value={h.logoSize} min={12} max={40} unit="px" onChange={(logoSize) => st.patchHeader({ logoSize })} /><ColorField label="Background" value={h.background} onChange={(background) => st.patchHeader({ background })} /></Section>}
      </>
    )
  }

  if (sel?.kind === 'footer') {
    return (
      <Section title="Footer">
        <Toggle label="Visible" checked={config.footer.visible} onChange={(visible) => st.patchFooter({ visible })} />
        <SelectField label="Footer look" value={config.footer.look} options={FOOTER_LOOKS} onChange={(look) => st.patchFooter({ look })} />
      </Section>
    )
  }

  if (sel?.kind === 'nav') {
    const i = config.header.items.find((x) => x.id === sel.id)
    if (!i) return null
    return (
      <Section title="Menu item">
        <TextField label="Label" value={i.label} onChange={(label) => st.patchNav(i.id, { label })} />
        <Toggle label="Visible" checked={i.visible} onChange={(visible) => st.patchNav(i.id, { visible })} />
      </Section>
    )
  }

  if (sel?.kind === 'element') {
    const e = config[sel.page].elements.find((x) => x.id === sel.id)
    if (!e) return null
    const p = (patch: Parameters<typeof st.patchElement>[2]) => st.patchElement(sel.page, e.id, patch)
    return (
      <>
        <Tabs tabs={T2} value={tab} onChange={setTab} />
        {tab === 'content' && <Section title={e.label}><Toggle label="Visible" checked={e.visible} onChange={(visible) => p({ visible })} /></Section>}
        {tab === 'style' && <>
          <Section title="Typography">
            <Slider label="Font size" value={e.fontSize} min={10} max={56} unit="px" onChange={(fontSize) => p({ fontSize })} />
            <Slider label="Font weight" value={e.weight} min={300} max={800} step={100} onChange={(weight) => p({ weight })} />
            <ColorField label="Color" value={e.color ?? config.theme.text} onChange={(color) => p({ color })} />
          </Section>
          <Section title="Spacing"><Slider label="Bottom spacing" value={e.spacing} min={0} max={48} unit="px" onChange={(spacing) => p({ spacing })} /></Section>
        </>}
      </>
    )
  }

  const t = config.theme
  return (
    <>
      <div className="m-4 flex items-start gap-2.5 rounded-lg bg-surface-3 p-3 text-xs text-muted"><MousePointerClick className="mt-0.5 size-4 shrink-0 text-faint" /><span>Select an element in the canvas, or a layer on the left, to edit it. Double-click text to edit in place.</span></div>
      {page === 'details' && <Section title="Details layout"><SelectField label="Layout template" value={config.details.layout} options={LAYOUTS} onChange={(layout) => st.commit((c) => ({ ...c, details: { ...c.details, layout } }))} /></Section>}
      {page === 'player' && <Section title="Player">
        <ColorField label="Background" value={config.player.background} onChange={(background) => st.commit((c) => ({ ...c, player: { ...c.player, background } }), 'player:bg')} />
        <SelectField label="Info placement" value={config.player.infoPlacement} options={PLACE} onChange={(infoPlacement) => st.commit((c) => ({ ...c, player: { ...c.player, infoPlacement } }))} />
      </Section>}
      <Section title="Quick theme" collapsible>
        <ColorField label="Primary" value={t.primary} onChange={(primary) => st.patchTheme({ primary })} />
        <ColorField label="Background" value={t.background} onChange={(background) => st.patchTheme({ background })} />
        <ColorField label="Surface" value={t.surface} onChange={(surface) => st.patchTheme({ surface })} />
        <ColorField label="Text" value={t.text} onChange={(text) => st.patchTheme({ text })} />
        <Slider label="Corner radius" value={t.radius} min={0} max={24} unit="px" onChange={(radius) => st.patchTheme({ radius })} />
      </Section>
    </>
  )
}

function titleFor(): string {
  const { config, selection: sel, page } = useBuilderStore.getState()
  if (!config) return 'Properties'
  if (sel?.kind === 'section') return config.home.sections.find((x) => x.id === sel.id)?.title ?? 'Section'
  if (sel?.kind === 'header') return 'Header & logo'
  if (sel?.kind === 'footer') return 'Footer'
  if (sel?.kind === 'nav') return config.header.items.find((x) => x.id === sel.id)?.label ?? 'Menu item'
  if (sel?.kind === 'element') return config[sel.page].elements.find((x) => x.id === sel.id)?.label ?? 'Element'
  return page === 'home' ? 'Home page' : page === 'details' ? 'Details page' : 'Player page'
}

export function RightPanel() {
  const selection = useBuilderStore((s) => s.selection)
  useBuilderStore((s) => s.config) // re-render when titles change
  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-10 flex min-h-14 items-center justify-between bg-surface-2/90 px-4 py-2 shadow-[inset_0_0_0_1px_var(--border)] backdrop-blur">
        <div className="min-w-0"><div className="text-xs text-faint">{selection ? 'Properties' : 'Page'}</div><div className="truncate text-[15px] font-semibold">{titleFor()}</div></div>
        {selection && <Button variant="ghost" size="icon-sm" aria-label="Clear selection" onClick={() => useBuilderStore.getState().select(null)}><X /></Button>}
      </div>
      <div key={selection ? JSON.stringify(selection) : 'page'} className="animate-fade-in"><Inspector /></div>
    </div>
  )
}
