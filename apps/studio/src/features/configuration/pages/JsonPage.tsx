import { useMemo, useState } from 'react'
import { AlertCircle, Check, Copy, Download, RotateCcw } from 'lucide-react'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { IssueList } from '@/features/clients/components/IssueList'
import { PageBody } from '@/components/common/PageBody'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/ui/segmented'
import { toast } from '@/stores/toastStore'
import { generateJson } from '../generators/generateJson'
import { WEB_FILES, generateWebFiles, type WebFileName } from '../generators/generateWebFiles'
import { applyJson } from '../generators/parseJson'
import { validateConfig } from '../validators/validate'
import { JsonBlock, JsonEditor } from '../components/JsonView'
import type { Issue, JsonObject } from '../types'

export default function JsonPage() {
  const config = useBuilderStore((s) => s.config)
  const [draft, setDraft] = useState<string | null>(null)
  const [mode, setMode] = useState<'visual' | 'json' | 'web'>('json')
  const [webFile, setWebFile] = useState<WebFileName>('template.json')
  const webFiles = useMemo(() => (config ? generateWebFiles(config, config.header.logoText) : null), [config])
  const generated = useMemo(() => (config ? JSON.stringify(generateJson(config), null, 2) : ''), [config])
  const text = draft ?? generated

  const parsed = useMemo(() => {
    if (draft === null || !config) return null
    try {
      const v: unknown = JSON.parse(draft)
      if (typeof v !== 'object' || v === null || Array.isArray(v)) return { error: 'Root must be a JSON object.' } as const
      return { ...applyJson(config, v as JsonObject), error: null }
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Invalid JSON' } as const
    }
  }, [draft, config])

  if (!config) return null
  const issues: Issue[] = parsed && !parsed.error && 'config' in parsed ? [...parsed.issues, ...validateConfig(parsed.config)] : validateConfig(config)
  const canApply = !!parsed && !parsed.error && !issues.some((i) => i.severity === 'error' && !i.group)
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    toast('JSON copied to clipboard', 'info')
  }
  const webText = webFiles ? JSON.stringify(webFiles[webFile], null, 2) : ''
  const copyWeb = async () => {
    await navigator.clipboard.writeText(webText)
    toast(`${webFile} copied to clipboard`, 'info')
  }
  const exportWeb = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([webText], { type: 'application/json' }))
    a.download = webFile
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const exportJson = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    a.download = `${config.id}-config.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const apply = () => {
    if (parsed && 'config' in parsed && !parsed.error) {
      useBuilderStore.getState().replaceConfig(parsed.config)
      setDraft(null)
      toast('JSON applied to the visual configuration')
    }
  }

  return (
    <PageBody wide title="JSON" description="The full configuration Studio publishes. It updates live as you edit visually; advanced users can edit it directly.">
      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          ariaLabel="Editor mode"
          items={[
            { value: 'visual', label: 'Visual editor' },
            { value: 'json', label: 'Advanced JSON' },
            { value: 'web', label: 'apps/web files' }
          ]}
        />
        <Badge dot tone={draft === null ? 'success' : 'warning'}>
          {draft === null ? 'Live: reflects visual changes' : 'Editing: not applied yet'}
        </Badge>
        <div className="ml-auto flex items-center gap-1.5">
          <Button variant="ghost" onClick={mode === 'web' ? copyWeb : copy}>
            <Copy />
            Copy
          </Button>
          <Button variant="ghost" disabled={draft === null} onClick={() => setDraft(null)}>
            <RotateCcw />
            Revert
          </Button>
          <Button onClick={mode === 'web' ? exportWeb : exportJson}>
            <Download />
            Download
          </Button>
          <Button variant="primary" disabled={!canApply} onClick={apply}>
            <Check />
            Apply
          </Button>
        </div>
      </div>
      {mode === 'web' ? (
        <div className="space-y-3">
          <p className="text-[13px] leading-[20px] text-muted">
            The files apps/web reads from <span className="font-mono">clients/{config.id}/</span>. <span className="font-mono">template.json</span> is how things look; <span className="font-mono">content.json</span> is a skeleton (section titles, no items yet).
          </p>
          <Segmented value={webFile} onChange={setWebFile} ariaLabel="File" items={WEB_FILES.map((f) => ({ value: f, label: f }))} />
          <div className="h-[min(62vh,640px)] overflow-hidden rounded-xl bg-[#0D0D0F]">
            <JsonBlock text={webText} className="h-full" />
          </div>
        </div>
      ) : mode === 'visual' ? (
        <p className="py-16 text-center text-sm leading-[22px] text-muted">
          The visual editor is the default way to edit: use the Builder, Theme, Features, Providers, Platforms and General tabs.
          <br />
          Every change there updates the JSON live.
        </p>
      ) : (
        <div className="flex flex-wrap items-start gap-8">
          <div className="h-[min(68vh,720px)] min-w-0 flex-[999_1_480px]">
            <JsonEditor value={text} onChange={setDraft} />
          </div>
          <aside className="min-w-0 flex-1 basis-[260px] space-y-3">
            <div className="flex items-baseline gap-2">
              <h2 className="text-[15px] leading-[22px] font-semibold">Problems</h2>
              {issues.length > 0 && <span className="text-danger-fg text-[13px]">{issues.length}</span>}
            </div>
            {parsed?.error && (
              <div role="alert" className="bg-danger-tint text-danger-fg flex items-start gap-2 rounded-lg px-3 py-2.5 text-[13px]">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>Syntax error: {parsed.error}</span>
              </div>
            )}
            <IssueList issues={issues} />
            <p className="text-faint pt-3 text-[13px] leading-[20px]">Edits here and in the forms stay in sync. Invalid JSON is never applied.</p>
          </aside>
        </div>
      )}
    </PageBody>
  )
}
