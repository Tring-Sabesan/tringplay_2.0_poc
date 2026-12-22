import type { Template } from '../types'
import { CLIENT_TEMPLATES } from './clientTemplates'

/** Built-in templates: the sample clients in `clients/`, with their real configs. Custom ones are added by the user. */
export const TEMPLATES: Template[] = CLIENT_TEMPLATES
export const recommendFor = (category: string, list: Template[] = TEMPLATES): Template[] => {
  const m = list.filter((t) => t.category === category)
  return [...m, ...list.filter((t) => t.category !== category).slice(0, Math.max(0, 3 - m.length))]
}
