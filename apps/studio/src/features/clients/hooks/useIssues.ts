import { useMemo } from 'react'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { validateConfig } from '@/features/configuration/validators/validate'

export function useIssues() {
  const config = useBuilderStore((s) => s.config)
  return useMemo(() => (config ? validateConfig(config) : []), [config])
}
