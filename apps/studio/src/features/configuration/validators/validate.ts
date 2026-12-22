import type { ClientConfig } from '@/features/visual-builder/types/config'
import { ALL_FIELDS, FIELD_MAP, fieldSelected, isActive, rootBlocker, settingOrDefault } from '../schemas'
import { PLATFORM_DEFS, PLATFORM_FIELDS, appliesTo } from '../schemas/platformSchema'
import type { FieldDef, Issue, SettingValue } from '../types'

const empty = (v: SettingValue) => v === null || v === '' || (Array.isArray(v) && v.length === 0)
const isUrl = (v: string) => {
  try {
    const u = new URL(v)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export const enabledPlatformIds = (c: ClientConfig) => PLATFORM_DEFS.filter((p) => c.platformOverrides[p.id]?.is_active !== false).map((p) => p.id)

export function validateConfig(config: ClientConfig): Issue[] {
  const s = config.settings,
    issues: Issue[] = []
  const push = (severity: Issue['severity'], f: FieldDef | { key: string; group?: string }, message: string) => issues.push({ severity, key: f.key, message, group: f.group })
  const platforms = enabledPlatformIds(config)

  for (const f of ALL_FIELDS) {
    if (!fieldSelected(f, s)) continue
    const v = settingOrDefault(s, f.key),
      active = isActive(f, s)
    if (active && f.required && empty(v)) push('error', f, `${f.label} is required.`)
    if (typeof v === 'string' && v) {
      if (f.url && !isUrl(v)) push('error', f, `${f.label} must be a valid http(s) URL.`)
      if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) push('error', f, `${f.label} must be a valid email.`)
    }
    if (f.type === 'number' && typeof v === 'number') {
      if (f.min !== undefined && v < f.min) push('error', f, `${f.label} must be at least ${f.min}.`)
      if (f.max !== undefined && v > f.max) push('error', f, `${f.label} must be at most ${f.max}.`)
    }
    if (f.control === 'localized' && v && typeof v === 'object' && !Array.isArray(v)) {
      for (const [lang, url] of Object.entries(v)) if (url && !isUrl(url)) push('error', f, `${f.label} (${lang}) must be a valid URL.`)
    }
    if (v === true && !active && v !== f.default) {
      const b = rootBlocker(f, s)
      push('warning', f, `${f.label} is on but depends on "${b?.label ?? f.dependsOn}", which is off. It will have no effect.`)
    }
    if (v === true && active && f.platforms) {
      const bad = platforms.filter((p) => !f.platforms?.includes(p))
      if (bad.length) push('warning', f, `${f.label} is not supported on ${bad.map((b) => PLATFORM_DEFS.find((d) => d.id === b)?.label).join(', ')}.`)
    }
  }

  const supported = settingOrDefault(s, 'common.supported_languages')
  if (Array.isArray(supported) && !supported.includes(String(settingOrDefault(s, 'common.default_language')))) {
    push('error', { key: 'common.supported_languages', group: 'general' }, 'Supported languages must include the default language.')
  }
  if (!config.home.sections.some((x) => x.visible)) push('warning', { key: 'ui_settings.home', group: 'builder' }, 'Home page has no visible sections.')

  for (const p of PLATFORM_DEFS) {
    const ov = config.platformOverrides[p.id] ?? {}
    for (const f of PLATFORM_FIELDS) if (ov[f.key] === true && !appliesTo(f, p)) push('warning', { key: `platforms.${p.id}.${f.key}`, group: 'platforms' }, `${f.label} is not supported on ${p.label}.`)
  }
  return issues
}
export { FIELD_MAP }
