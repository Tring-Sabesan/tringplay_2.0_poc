import { useEffect } from 'react'
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useSelectedClient } from '@/stores/selectedClientStore'
import { useBuilderStore } from '@/features/visual-builder/store/builderStore'
import { configService } from '@/features/visual-builder/services/configService'
import { buildInitialConfig, normalizeConfig } from '@/features/visual-builder/data/defaultConfig'
import { versionService } from '@/features/version-history/services/versionService'
import { CLIENT_MODULES } from '@/constants/navigation'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { clientService } from '../services/clientService'

export const MODULES = CLIENT_MODULES.map((m) => [m.slug, m.label] as const)

/** Loads the client's configuration into the builder store, then renders the active module. Chrome lives in AppShell. */
export default function ClientWorkspace() {
  const { clientId = '' } = useParams()
  const { pathname } = useLocation()
  const select = useSelectedClient((s) => s.select)
  const { data: client, isLoading } = useQuery({ queryKey: ['client', clientId], queryFn: () => clientService.get(clientId) })
  const loadedId = useBuilderStore((s) => s.clientId)
  const moduleKey = pathname.split('/')[3] ?? 'overview'

  useEffect(() => { select(clientId) }, [clientId, select])
  useEffect(() => {
    if (!client || loadedId === client.id) return
    let cancelled = false
    void (async () => {
      const saved = await configService.get(client.id)
      const config = saved ? normalizeConfig(client, saved) : buildInitialConfig(client)
      await versionService.ensureBaseline(client, config)
      if (!cancelled) useBuilderStore.getState().load(config)
    })()
    return () => { cancelled = true }
  }, [client, loadedId])

  if (!isLoading && !client) return <Navigate to="/clients" replace />
  if (!client || loadedId !== clientId) return <div className="space-y-4 p-8"><Skeleton className="h-8 w-64" /><Skeleton className="h-40 w-full max-w-4xl" /><Skeleton className="h-40 w-full max-w-4xl" /></div>
  return <ErrorBoundary><div key={moduleKey} className="h-full animate-fade-in"><Outlet /></div></ErrorBoundary>
}
