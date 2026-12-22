import type { ClientConfig, PageKey } from '@/features/visual-builder/types/config'

/**
 * The real TringPlay web app is hosted separately. Studio embeds it and tells it
 * which configuration to render:
 *
 *  1. URL:        <VITE_PREVIEW_URL>?configId=<clientId>&page=<home|details|player>&preview=1
 *  2. postMessage (so unsaved drafts render live without a round-trip to the backend):
 *       studio → app  { source: 'tringplay-studio', type: 'config', configId, page, config }
 *       app → studio  { source: 'tringplay-app',    type: 'ready' }   (request the current config)
 */
export const PREVIEW_BASE_URL: string | undefined = import.meta.env.VITE_PREVIEW_URL || undefined

export function previewUrl(configId: string, page: PageKey): string | null {
  if (!PREVIEW_BASE_URL) return null
  try {
    const u = new URL(PREVIEW_BASE_URL, window.location.href)
    u.searchParams.set('configId', configId)
    u.searchParams.set('page', page)
    u.searchParams.set('preview', '1')
    return u.toString()
  } catch { return null }
}

export const configMessage = (configId: string, page: PageKey, config: ClientConfig) => ({ source: 'tringplay-studio', type: 'config', configId, page, config })
