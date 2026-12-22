import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { loadShowcaseClients } from './clients'
import './host.css'
// The variant renderer, shared with the web app's /design-showcase/preview route.
import { ComposePreview } from '@showcase/compose-preview'
import { PreviewPage } from '@showcase/preview-page'
import type { PreviewKind } from '@showcase/types'

const q = new URLSearchParams(window.location.search)
document.documentElement.setAttribute('data-ui-button-radius', 'soft')
const client = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      {q.get('kind') === 'compose'
        ? <ComposePreview clients={loadShowcaseClients()} />
        : <PreviewPage kind={(q.get('kind') ?? 'header') as PreviewKind} variant={q.get('variant') ?? 'classic'} clients={loadShowcaseClients()} />}
    </QueryClientProvider>
  </StrictMode>,
)
