import { createLocalRepository } from '@/services/localRepository'
import type { Client, NewClient } from '../types/client'

const mk = (c: Partial<Client> & Pick<Client, 'id' | 'name' | 'category' | 'color' | 'updatedAt'>): Client => ({
  logo: null, description: '', website: '', contactEmail: '', platforms: ['Web', 'Android Mobile', 'iOS'],
  mediaProvider: 'jwplayer', authProvider: 'inplayer', extraProviders: [], templateId: null,
  status: 'active', version: '1.0', configState: 'draft', ...c,
})
const SEED: Client[] = [
  mk({ id:'client-b', name:'BlueReel', category:'Movies', color:'#1a98ff', description:'Movies, series and live channels, all in one place.', templateId:'client-b', version:'1.0', configState:'published', updatedAt:'2026-12-01T10:00:00Z' }),
]
const repo = createLocalRepository<Client>('tp-clients-v3', SEED)
const COLORS = ['#6d5efc', '#f97316', '#14b8a6', '#ec4899', '#3b82f6', '#eab308']

export const clientService = {
  list: () => repo.list(),
  get: (id: string) => repo.get(id),
  remove: (id: string) => repo.remove(id),
  async create(input: NewClient): Promise<Client> {
    if (await repo.get(input.id)) throw new Error(`Client ID "${input.id}" already exists.`)
    return repo.save({ ...input, status: 'active', version: '1.0', configState: 'draft', updatedAt: new Date().toISOString(), color: COLORS[Math.floor(Math.random() * COLORS.length)] })
  },
  async update(id: string, patch: Partial<Client>) {
    const c = await repo.get(id); if (!c) throw new Error('Client not found')
    return repo.save({ ...c, ...patch, updatedAt: new Date().toISOString() })
  },
  async setStatus(id: string, status: Client['status']) {
    const c = await repo.get(id); if (c) await repo.save({ ...c, status, updatedAt: new Date().toISOString() })
  },
}
