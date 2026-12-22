import { createLocalRepository } from '@/services/localRepository'
import type { Client } from '@/features/clients/types/client'
import { clientService } from '@/features/clients/services/clientService'
import { configService } from '@/features/visual-builder/services/configService'
import type { ClientConfig } from '@/features/visual-builder/types/config'
import { SCHEMA_VERSION } from '@/features/configuration/schemas'

export type VersionStatus = 'draft' | 'published' | 'archived'
export interface VersionRecord {
  id: string; clientId: string; number: string; description: string; createdAt: string; updatedBy: string
  status: VersionStatus; schemaVersion: string; config: ClientConfig
}
export interface PublishRecord { id: string; clientId: string; version: string; at: string; by: string }

const versions = createLocalRepository<VersionRecord>('tp-versions', [])
const publishes = createLocalRepository<PublishRecord>('tp-publishes', [])

export const compareVersions = (a: string, b: string) => {
  const [a1, a2] = a.split('.').map(Number), [b1, b2] = b.split('.').map(Number)
  return a1 - b1 || a2 - b2
}
const bump = (v: string) => { const [maj, min] = v.split('.').map(Number); return `${maj}.${min + 1}` }
const rid = () => Math.random().toString(36).slice(2, 10)

export const versionService = {
  async list(clientId: string): Promise<VersionRecord[]> {
    return (await versions.list()).filter((v) => v.clientId === clientId).sort((a, b) => compareVersions(b.number, a.number))
  },
  async publishes(clientId: string): Promise<PublishRecord[]> {
    return (await publishes.list()).filter((p) => p.clientId === clientId).sort((a, b) => b.at.localeCompare(a.at))
  },
  /** Gives clients that pre-date version records a baseline entry. */
  async ensureBaseline(client: Client, config: ClientConfig) {
    if ((await this.list(client.id)).length) return
    await versions.save({ id: `${client.id}@baseline`, clientId: client.id, number: client.version, description: 'Initial configuration', createdAt: client.updatedAt, updatedBy: 'system', status: client.configState === 'published' ? 'published' : 'draft', schemaVersion: SCHEMA_VERSION, config })
  },
  async save(client: Client, config: ClientConfig, description: string, by: string): Promise<VersionRecord> {
    const existing = await this.list(client.id)
    const number = existing.length ? bump(existing[0].number) : client.version
    for (const v of existing.filter((x) => x.status === 'draft')) await versions.save({ ...v, status: 'archived' })
    const rec: VersionRecord = { id: rid(), clientId: client.id, number, description, createdAt: new Date().toISOString(), updatedBy: by, status: 'draft', schemaVersion: SCHEMA_VERSION, config: structuredClone(config) }
    await versions.save(rec)
    await configService.save(config)
    await clientService.update(client.id, { version: number, configState: 'draft', status: config.settings['common.is_client_active'] === false ? 'inactive' : 'active' })
    return rec
  },
  async publish(client: Client, number: string, by: string) {
    const all = await this.list(client.id)
    const target = all.find((v) => v.number === number)
    if (!target) throw new Error(`Version ${number} not found.`)
    for (const v of all.filter((x) => x.status === 'published')) await versions.save({ ...v, status: 'archived' })
    await versions.save({ ...target, status: 'published' })
    await publishes.save({ id: rid(), clientId: client.id, version: number, at: new Date().toISOString(), by })
    await clientService.update(client.id, { version: number, configState: 'published' })
  },
  /** Rollback never deletes: it creates a new version from the restored configuration. */
  async rollback(client: Client, number: string, by: string): Promise<VersionRecord> {
    const src = (await this.list(client.id)).find((v) => v.number === number)
    if (!src) throw new Error(`Version ${number} not found.`)
    return this.save(client, src.config, `Rollback to ${number}`, by)
  },
}
