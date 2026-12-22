import type { ClientConfig, HeaderConfig, Section } from '@/features/visual-builder/types/config'
import { ALL_FIELDS, FIELD_MAP, SCHEMA_VERSION, fieldSelected, settingOrDefault } from '../schemas'
import { PLATFORM_DEFS, PLATFORM_FIELDS, appliesTo } from '../schemas/platformSchema'
import type { Issue, JsonObject, JsonValue, SettingValue } from '../types'
import { flatten, getPath, snake } from '../utilities/path'
import { COLOR_KEYS, STYLE_KEYS, TYPO_KEYS, platformValue } from './generateJson'

const isObj = (v: JsonValue | undefined): v is JsonObject => typeof v === 'object' && v !== null && !Array.isArray(v)
const matches = (type: string, v: JsonValue): boolean => (type === 'boolean' ? typeof v === 'boolean' : type === 'number' ? typeof v === 'number' : type === 'string' ? typeof v === 'string' : type === 'list' ? Array.isArray(v) && v.every((x) => typeof x === 'string') : isObj(v))

const STRUCTURAL = ['schema_version', 'ui_settings.header', 'ui_settings.footer', 'ui_settings.home', 'ui_settings.details', 'ui_settings.player', 'ui_settings.typography', 'ui_settings.styling', 'theme_colors', 'platforms']

/** Inverse of generateJson: applies a JSON document onto a config and reports problems. */
export function applyJson(base: ClientConfig, json: JsonObject): { config: ClientConfig; issues: Issue[] } {
  const issues: Issue[] = []
  const settings: Record<string, SettingValue> = { ...base.settings }
  const known = new Set<string>()

  // provider selection first, so provider-specific keys are interpreted correctly
  for (const k of ['common.media_provider', 'common.authentication_type']) {
    const v = getPath(json, k)
    if (typeof v === 'string') settings[k] = v
  }
  for (const f of ALL_FIELDS) {
    if (!fieldSelected(f, settings)) continue
    known.add(f.key)
    const v = getPath(json, f.key)
    if (v === undefined) continue
    if (!matches(f.type, v)) {
      issues.push({ severity: 'error', key: f.key, message: `${f.key} should be ${f.type}.` })
      continue
    }
    settings[f.key] = v as SettingValue
  }

  let next: ClientConfig = { ...base, settings, theme: { ...base.theme } }
  const theme: Record<string, unknown> = { ...next.theme }
  const readGroup = (path: string, keys: readonly string[]) => {
    const g = getPath(json, path)
    if (!isObj(g)) return
    for (const k of keys) {
      const v = g[snake(k)]
      if (v !== undefined && typeof v === typeof theme[k]) theme[k] = v
      else if (v !== undefined)
        issues.push({
          severity: 'error',
          key: `${path}.${snake(k)}`,
          message: `${path}.${snake(k)} has the wrong type.`
        })
    }
  }
  readGroup('theme_colors', COLOR_KEYS)
  readGroup('ui_settings.typography', TYPO_KEYS)
  readGroup('ui_settings.styling', STYLE_KEYS)
  const neutral = getPath(json, 'theme_colors.neutral')
  if (Array.isArray(neutral) && neutral.every((x) => typeof x === 'string')) theme.neutral = neutral
  next = { ...next, theme: theme as unknown as ClientConfig['theme'] }

  const header = getPath(json, 'ui_settings.header'),
    sections = getPath(json, 'ui_settings.home.sections')
  const details = getPath(json, 'ui_settings.details'),
    player = getPath(json, 'ui_settings.player'),
    footer = getPath(json, 'ui_settings.footer')
  if (isObj(footer) && typeof footer.visible === 'boolean' && typeof footer.look === 'string') next = { ...next, footer: footer as unknown as ClientConfig['footer'] }
  if (isObj(header) && Array.isArray(header.items)) next = { ...next, header: header as unknown as HeaderConfig }
  if (Array.isArray(sections) && sections.every((x) => isObj(x) && typeof x.id === 'string' && (x.kind === 'hero' || x.kind === 'rail' || x.kind === 'block'))) next = { ...next, home: { sections: sections as unknown as Section[] } }
  else if (sections !== undefined)
    issues.push({
      severity: 'error',
      key: 'ui_settings.home.sections',
      message: 'Home sections are malformed.'
    })
  if (isObj(details) && Array.isArray(details.elements)) next = { ...next, details: details as unknown as ClientConfig['details'] }
  if (isObj(player) && Array.isArray(player.elements)) next = { ...next, player: player as unknown as ClientConfig['player'] }

  const plat = getPath(json, 'platforms'),
    overrides: Record<string, Record<string, SettingValue>> = {}
  if (isObj(plat)) {
    for (const p of PLATFORM_DEFS) {
      const src = plat[p.id]
      if (!isObj(src)) continue
      const ov: Record<string, SettingValue> = {}
      for (const f of PLATFORM_FIELDS) {
        if (!appliesTo(f, p) || src[f.key] === undefined) continue
        const v = src[f.key] as SettingValue
        const baseline = platformValue({ ...next, platformOverrides: {} }, p.id, f.key)
        if (JSON.stringify(v) !== JSON.stringify(baseline)) ov[f.key] = v
      }
      if (Object.keys(ov).length) overrides[p.id] = ov
    }
    next = { ...next, platformOverrides: overrides }
  }

  const version = json.schema_version
  if (typeof version === 'string' && version.split('.')[0] !== SCHEMA_VERSION.split('.')[0])
    issues.push({
      severity: 'warning',
      key: 'schema_version',
      message: `Schema ${version} differs from supported ${SCHEMA_VERSION}.`
    })
  for (const path of Object.keys(flatten(json))) {
    const ok = known.has(path) || STRUCTURAL.some((s) => path === s || path.startsWith(`${s}.`)) || [...known].some((k) => path.startsWith(`${k}.`))
    if (!ok && FIELD_MAP[path] === undefined)
      issues.push({
        severity: 'warning',
        key: path,
        message: `Unsupported key "${path}" was ignored.`
      })
  }
  void settingOrDefault
  return { config: next, issues }
}
