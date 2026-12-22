import { loadShowcaseClients } from '../../../../showcase-host/clients'
import type { BlockComponent } from '../types/config'

/** The content sections (hero excluded) a sample client's content.json has for a component, so a block can pick which one it shows. */
export function contentSections(clientId: string, component: BlockComponent): { id: string; title: string }[] {
  const client = loadShowcaseClients().find((c) => c.client.id === clientId)
  return (client?.client.sections ?? []).filter((s) => s.type === component).map((s) => ({ id: s.id, title: s.title || s.id }))
}
