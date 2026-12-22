import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { loadShowcaseClients } from './clients'
import './host.css'
// The interactive showcase page, shared with the web app's /design-showcase route.
import { PreviewUrlContext } from '@showcase/preview-frame'
import { ShowcasePage } from '@showcase/showcase-page'

document.documentElement.setAttribute('data-ui-button-radius', 'soft')
document.documentElement.classList.add('dark')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PreviewUrlContext.Provider value={(spec, query) => `/preview.html?kind=${encodeURIComponent(spec.kind)}&variant=${encodeURIComponent(spec.variant)}&${query}`}>
      <ShowcasePage clients={loadShowcaseClients()} />
    </PreviewUrlContext.Provider>
  </StrictMode>,
)
