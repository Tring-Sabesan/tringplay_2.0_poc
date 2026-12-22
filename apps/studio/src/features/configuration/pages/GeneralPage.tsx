import { useIssues } from '@/features/clients/hooks/useIssues'
import { ErrorSummary, SchemaForm } from '../components/SchemaForm'
import { GENERAL_FIELDS } from '../schemas/generalSchema'

export default function GeneralPage() {
  const issues = useIssues()
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1600px] animate-fade-in space-y-6 px-6 pb-16 pt-5">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em]">General</h1>
          <p className="text-[13px] text-muted">Common settings shared by every platform. Language-specific values follow the supported languages.</p>
        </div>
        <ErrorSummary fields={GENERAL_FIELDS} issues={issues} />
        <SchemaForm cards fields={GENERAL_FIELDS} showAdvanced issues={issues} />
      </div>
    </div>
  )
}
