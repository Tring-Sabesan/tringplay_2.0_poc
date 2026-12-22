import { createLocalRepository } from '@/services/localRepository'
import type { ClientConfig } from '../types/config'

const repo = createLocalRepository<ClientConfig>('tp-configs-v2', [])
export const configService = {
  get: (clientId: string) => repo.get(clientId),
  save: (config: ClientConfig) => repo.save(config),
}
