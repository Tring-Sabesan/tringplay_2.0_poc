import { useMemo, useState } from 'react'
import { AlertCircle, Check, Copy } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/ui/segmented'
import { toast } from '@/stores/toastStore'
import { JsonBlock } from '@/features/configuration/components/JsonView'
import { generateJson } from '@/features/configuration/generators/generateJson'
import { WEB_FILES, generateWebFiles } from '@/features/configuration/generators/generateWebFiles'
import { applyJson } from '@/features/configuration/generators/parseJson'
import { applyWebFile } from '@/features/configuration/generators/parseWebFiles'
import type { JsonObject } from '@/features/configuration/types'
import { useBuilderStore } from '../store/builderStore'

type View = (typeof WEB_FILES)[number] | 'studio'

/** View the draft as JSON and copy it, or paste JSON to apply it to the builder. */
export function JsonDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const config = useBuilderStore((s) => s.config)
  const [tab, setTab] = useState<'view' | 'paste'>('view')
  const [view, setView] = useState<View>('template.json')
  const [draft, setDraft] = useState('')
  const files = useMemo(() => (config ? generateWebFiles(config, config.header.logoText) : null), [config])
  const text = useMemo(() => (!config || !files ? '' : JSON.stringify(view === 'studio' ? generateJson(config) : files[view], null, 2)), [config, files, view])

  const parsed = useMemo(() => {
    if (!draft.trim() || !config) return null
    try {
      const v: unknown = JSON.parse(draft)
      if (typeof v !== 'object' || v === null || Array.isArray(v)) return { error: 'The root must be a JSON object.' }
      const json = v as JsonObject
      if ('schema_version' in json) {
        const r = applyJson(config, json)
        return { config: r.config, label: 'Studio configuration', notes: r.issues.filter((i) => i.severity === 'error').map((i) => i.message) }
      }
      const r = applyWebFile(config, json)
      return 'error' in r ? r : { config: r.config, label: `${r.kind}.json`, notes: r.notes }
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Invalid JSON' }
    }
  }, [draft, config])

  if (!config) return null
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    toast(`${view === 'studio' ? 'Studio configuration' : view} copied`, 'info')
  }
  const apply = () => {
    if (!parsed || 'error' in parsed) return
    useBuilderStore.getState().replaceConfig(parsed.config)
    toast(`${parsed.label} applied to the builder`)
    setDraft('')
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title="JSON"
      description="See the files apps/web reads for this page and copy them, or paste JSON to load it into the builder."
      footer={
        tab === 'view' ? (
          <Button onClick={copy}>
            <Copy />
            Copy {view === 'studio' ? 'JSON' : view}
          </Button>
        ) : (
          <Button variant="primary" disabled={!parsed || 'error' in parsed} onClick={apply}>
            <Check />
            Apply to builder
          </Button>
        )
      }
    >
      <div className="space-y-3">
        <Segmented
          value={tab}
          onChange={setTab}
          ariaLabel="JSON mode"
          items={[
            { value: 'view', label: 'View & copy' },
            { value: 'paste', label: 'Paste JSON' }
          ]}
        />
        {tab === 'view' ? (
          <>
            <Segmented value={view} onChange={setView} ariaLabel="File" items={[...WEB_FILES.map((f) => ({ value: f, label: f })), { value: 'studio' as const, label: 'Studio config' }]} />
            <div className="h-[min(52vh,520px)] overflow-hidden rounded-xl bg-[#0D0D0F]">
              <JsonBlock text={text} className="h-full" />
            </div>
          </>
        ) : (
          <>
            <textarea
              aria-label="Paste JSON"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              spellCheck={false}
              placeholder={'Paste a template.json, content.json, theme.json, navigation.json or a Studio configuration…'}
              className="h-[min(44vh,440px)] w-full resize-none rounded-xl bg-[#0D0D0F] p-4 font-mono text-[13px] leading-[22px] text-fg outline-none placeholder:text-faint focus:shadow-[var(--focus-ring)]"
            />
            {parsed && 'error' in parsed && (
              <div role="alert" className="flex items-start gap-2 rounded-lg bg-danger-tint px-3 py-2.5 text-[13px] text-danger-fg">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{parsed.error}</span>
              </div>
            )}
            {parsed && !('error' in parsed) && (
              <div className="rounded-lg bg-success-tint px-3 py-2.5 text-[13px] text-success-fg">
                Recognised as {parsed.label}. Apply to load it into the builder.
                {parsed.notes.map((n) => (
                  <div key={n} className="mt-1 text-muted">
                    {n}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Dialog>
  )
}
