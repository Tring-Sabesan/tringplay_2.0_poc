import type { FieldDef, SettingValue } from '../types'
import { FEATURE_FIELDS } from './featureSchema'
import { GENERAL_FIELDS } from './generalSchema'
import { LAMBDA_FIELDS, PROVIDERS } from './providerSchemas'

export const SCHEMA_VERSION = '1.0.0'
export const ALL_FIELDS: FieldDef[] = [...GENERAL_FIELDS, ...PROVIDERS.flatMap((p) => p.fields), ...LAMBDA_FIELDS, ...FEATURE_FIELDS]
export const FIELD_MAP: Record<string, FieldDef> = Object.fromEntries(ALL_FIELDS.map((f) => [f.key, f]))

export const settingOrDefault = (settings: Record<string, SettingValue>, key: string): SettingValue => settings[key] ?? FIELD_MAP[key]?.default ?? null
export const selectedProviders = (s: Record<string, SettingValue>): string[] => [String(settingOrDefault(s, 'common.media_provider')), String(settingOrDefault(s, 'common.authentication_type'))]
export const fieldSelected = (f: FieldDef, s: Record<string, SettingValue>) => !f.providers || f.providers.some((p) => selectedProviders(s).includes(p))

/** A field is active when every flag in its dependency chain is on. */
export function isActive(f: FieldDef, s: Record<string, SettingValue>): boolean {
  if (!f.dependsOn) return true
  const parent = FIELD_MAP[f.dependsOn]
  return settingOrDefault(s, f.dependsOn) === true && (!parent || isActive(parent, s))
}
export const rootBlocker = (f: FieldDef, s: Record<string, SettingValue>): FieldDef | null => {
  let cur: FieldDef | undefined = f
  while (cur?.dependsOn) {
    const parent: FieldDef | undefined = FIELD_MAP[cur.dependsOn]
    if (settingOrDefault(s, cur.dependsOn) !== true) return parent ?? null
    cur = parent
  }
  return null
}

export function defaultSettings(extra: Record<string, SettingValue> = {}): Record<string, SettingValue> {
  return { ...Object.fromEntries(ALL_FIELDS.map((f) => [f.key, f.default])), ...extra }
}
