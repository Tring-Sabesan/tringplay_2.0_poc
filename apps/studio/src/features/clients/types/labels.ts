import { AUTH_PROVIDERS, MEDIA_PROVIDERS } from '@/constants/catalog'
const all = [...MEDIA_PROVIDERS, ...AUTH_PROVIDERS]
export const providerLabel = (id: string) => all.find((p) => p.id === id)?.label ?? id
