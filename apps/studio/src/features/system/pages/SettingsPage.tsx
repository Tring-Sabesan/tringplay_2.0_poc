import { PageBody, SectionLabel } from '@/components/common/PageBody'
import { Button } from '@/components/ui/button'
import { confirmDialog } from '@/components/ui/confirm'
import { Switch } from '@/components/ui/switch'
import { useThemeStore } from '@/stores/themeStore'

const SettingRow = ({ label, description, children }: { label: string; description: string; children: React.ReactNode }) => (
  <div className="-mx-3 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 rounded-lg px-3 py-4 transition-colors hover:bg-surface-2">
    <div className="w-full max-w-[280px]"><div className="text-sm font-medium">{label}</div><div className="text-[13px] leading-5 text-muted">{description}</div></div>
    <div className="flex items-center">{children}</div>
  </div>
)

export default function SettingsPage() {
  const { mode, toggle } = useThemeStore()
  const reset = async () => {
    if (!(await confirmDialog({ title: 'Reset demo data?', description: 'Delete all local demo data (clients, configs, versions, templates). You will stay signed in.', confirmLabel: 'Reset', destructive: true }))) return
    Object.keys(localStorage).filter((k) => k.startsWith('tp-') && k !== 'tp-theme').forEach((k) => localStorage.removeItem(k))
    location.href = '/dashboard'
  }
  return (
    <PageBody title="Settings" description="Preferences for this workspace.">
      <div className="max-w-3xl space-y-14 pt-4">
        <section>
          <SectionLabel>Appearance</SectionLabel>
          <SettingRow label="Dark mode" description="Applies to the studio, not client apps."><Switch label="Dark mode" checked={mode === 'dark'} onChange={toggle} /></SettingRow>
        </section>
        <section>
          <SectionLabel>Danger zone</SectionLabel>
          <SettingRow label="Reset demo data" description="Data is stored in this browser until a backend is connected."><Button variant="danger" onClick={() => void reset()}>Reset</Button></SettingRow>
        </section>
      </div>
    </PageBody>
  )
}
