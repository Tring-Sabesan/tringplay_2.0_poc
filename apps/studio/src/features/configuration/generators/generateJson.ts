import type { ClientConfig, ThemeConfig } from '@/features/visual-builder/types/config'
import { ALL_FIELDS, SCHEMA_VERSION, fieldSelected, selectedProviders, settingOrDefault } from '../schemas'
import { PLATFORM_DEFS, PLATFORM_FIELDS, appliesTo } from '../schemas/platformSchema'
import type { JsonObject, JsonValue, SettingValue } from '../types'
import { setPath, snake } from '../utilities/path'

export const COLOR_KEYS = ['primary', 'secondary', 'accent', 'background', 'surface', 'text', 'textMuted', 'buttonBg', 'buttonText', 'border', 'success', 'warning', 'error'] as const
export const TYPO_KEYS = ['headingFont', 'bodyFont', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing'] as const
export const STYLE_KEYS = ['radius', 'shadow', 'cardGradient', 'buttonGradient', 'overlayOpacity', 'spacing'] as const

export const platformValue = (c: ClientConfig, platformId: string, key: string): SettingValue => {
  const f = PLATFORM_FIELDS.find((x) => x.key === key)
  const ov = c.platformOverrides[platformId]
  if (ov && key in ov) return ov[key]
  return f?.globalKey ? settingOrDefault(c.settings, f.globalKey) : (f?.default ?? null)
}

const pick = (t: ThemeConfig, keys: readonly (keyof ThemeConfig)[]): JsonObject => Object.fromEntries(keys.map((k) => [snake(k), t[k] as JsonValue]))

/** Produces the delivery JSON. Disabled-feature values are preserved; fields of unselected providers are omitted. */
export function generateJson(config: ClientConfig): JsonObject {
  const s = config.settings
  const [media] = selectedProviders(s)
  const root: JsonObject = {
    schema_version: SCHEMA_VERSION,
    common: {},
    [media]: {},
    lambdaEndpoints: {},
    authentication: {},
    subscription: {},
    feature_flags: {},
    ui_settings: {},
    theme_colors: {},
    platforms: {}
  }
  for (const f of ALL_FIELDS) if (fieldSelected(f, s)) setPath(root, f.key, settingOrDefault(s, f.key) as JsonValue)

  const ui = root.ui_settings as JsonObject
  ui.header = JSON.parse(JSON.stringify(config.header)) as JsonValue
  ui.footer = JSON.parse(JSON.stringify(config.footer)) as JsonValue
  ui.home = { sections: JSON.parse(JSON.stringify(config.home.sections)) as JsonValue }
  ui.details = JSON.parse(JSON.stringify(config.details)) as JsonValue
  ui.player = JSON.parse(JSON.stringify(config.player)) as JsonValue
  ui.typography = pick(config.theme, TYPO_KEYS)
  ui.styling = pick(config.theme, STYLE_KEYS)
  root.theme_colors = { ...pick(config.theme, COLOR_KEYS), neutral: config.theme.neutral }

  const platforms: JsonObject = {}
  for (const p of PLATFORM_DEFS) {
    if (platformValue(config, p.id, 'is_active') === false) {
      platforms[p.id] = { is_active: false }
      continue
    }
    platforms[p.id] = Object.fromEntries(PLATFORM_FIELDS.filter((f) => appliesTo(f, p)).map((f) => [f.key, platformValue(config, p.id, f.key) as JsonValue]))
  }
  root.platforms = platforms
  return root
}
