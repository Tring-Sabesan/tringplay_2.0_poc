import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { AppShell } from './layouts/AppShell'
import { Spinner } from '@/components/ui/spinner'
import { useAuthStore } from '@/stores/authStore'
import { useSelectedClient } from '@/stores/selectedClientStore'

const page = <T extends { default: React.ComponentType }>(load: () => Promise<T>) => { const C = lazy(load); return <Suspense fallback={<Spinner />}><C /></Suspense> }

function Protected() {
  const user = useAuthStore((s) => s.user)
  return user ? <Outlet /> : <Navigate to="/login" replace />
}
/** Legacy /<module> links resolve to the selected client's module. */
function ToSelected({ module }: { module: string }) {
  const id = useSelectedClient((s) => s.clientId)
  return <Navigate to={id ? `/c/${id}/${module}` : '/clients'} replace />
}
const wrap = (el: ReactNode) => el

export const router = createBrowserRouter([
  { path: '/login', element: page(() => import('@/features/auth/pages/LoginPage')) },
  {
    element: <Protected />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: page(() => import('@/features/dashboard/pages/DashboardPage')) },
          { path: 'clients', element: page(() => import('@/features/clients/pages/ClientsPage')) },
          { path: 'clients/new', element: page(() => import('@/features/onboarding/pages/OnboardingPage')) },
          { path: 'templates', element: page(() => import('@/features/templates/pages/TemplatesPage')) },
          { path: 'templates/builder/:templateId', element: page(() => import('@/features/templates/pages/TemplateBuilderPage')) },
          { path: 'design-showcase', element: page(() => import('@/features/showcase/pages/DesignShowcasePage')) },
          { path: 'users', element: page(() => import('@/features/system/pages/UsersPage')) },
          { path: 'settings', element: page(() => import('@/features/system/pages/SettingsPage')) },
          { path: 'builder', element: <ToSelected module="builder" /> },
          {
            path: 'c/:clientId',
            element: page(() => import('@/features/clients/pages/ClientWorkspace')),
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: page(() => import('@/features/clients/pages/OverviewPage')) },
              { path: 'builder', element: page(() => import('@/features/visual-builder/pages/BuilderPage')) },
              { path: 'theme', element: page(() => import('@/features/theme/pages/ThemePage')) },
              { path: 'features', element: page(() => import('@/features/configuration/pages/FeaturesPage')) },
              { path: 'providers', element: page(() => import('@/features/providers/pages/ProvidersPage')) },
              { path: 'platforms', element: page(() => import('@/features/platforms/pages/PlatformsPage')) },
              { path: 'general', element: page(() => import('@/features/configuration/pages/GeneralPage')) },
              { path: 'json', element: page(() => import('@/features/configuration/pages/JsonPage')) },
              { path: 'versions', element: page(() => import('@/features/version-history/pages/VersionsPage')) },
              { path: 'publish-history', element: page(() => import('@/features/version-history/pages/PublishHistoryPage')) },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: wrap(<Navigate to="/dashboard" replace />) },
])
