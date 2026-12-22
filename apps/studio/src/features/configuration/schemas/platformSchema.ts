import type { SettingValue } from '../types'

export type PlatformKind = 'web' | 'tv' | 'mobile'
export interface PlatformDef {
  id: string
  label: string
  kind: PlatformKind
}
export const PLATFORM_DEFS: PlatformDef[] = [
  { id: 'web', label: 'Web', kind: 'web' },
  { id: 'samsung', label: 'Samsung', kind: 'tv' },
  { id: 'lg', label: 'LG', kind: 'tv' },
  { id: 'vizio', label: 'Vizio', kind: 'tv' },
  { id: 'android_mobile', label: 'Android Mobile', kind: 'mobile' },
  { id: 'android_tv', label: 'Android TV', kind: 'tv' },
  { id: 'fire_tv', label: 'Fire TV', kind: 'tv' },
  { id: 'ios', label: 'iOS', kind: 'mobile' },
  { id: 'tvos', label: 'tvOS', kind: 'tv' },
  { id: 'roku', label: 'Roku', kind: 'tv' }
]
export const platformIdFromLabel = (label: string) => PLATFORM_DEFS.find((p) => p.label === label)?.id

export interface PlatformField {
  key: string
  label: string
  description: string
  type: 'boolean' | 'string' | 'number' | 'select' | 'color'
  default: SettingValue
  options?: readonly string[]
  globalKey?: string
  kinds?: PlatformKind[]
  platforms?: string[]
  section: string
}
export const appliesTo = (f: PlatformField, p: PlatformDef) => (f.platforms ? f.platforms.includes(p.id) : f.kinds ? f.kinds.includes(p.kind) : true)

const b = (key: string, label: string, description: string, section: string, o: Partial<PlatformField> = {}): PlatformField => ({ key, label, description, type: 'boolean', default: true, section, ...o })
const n = (key: string, label: string, description: string, def: number): PlatformField => ({
  key,
  label,
  description,
  type: 'number',
  default: def,
  section: 'Roku EPG',
  platforms: ['roku']
})
const c = (key: string, label: string, def: string): PlatformField => ({
  key,
  label,
  description: label,
  type: 'color',
  default: def,
  section: 'Roku EPG',
  platforms: ['roku']
})

export const PLATFORM_FIELDS: PlatformField[] = [
  b('is_active', 'Client active on platform', 'Inactive platforms receive no configuration.', 'Common'),
  {
    key: 'player_type',
    label: 'Player type',
    description: 'Playback engine.',
    type: 'select',
    default: 'default',
    options: ['default', 'native', 'jwplayer', 'shaka'],
    section: 'Common'
  },
  b('autoplay', 'Autoplay', 'Start the next item automatically.', 'Common', {
    globalKey: 'ui_settings.app.autoplay'
  }),
  b('auth_enabled', 'Authentication', 'Require sign-in on this platform.', 'Common', {
    globalKey: 'authentication.is_auth_enabled'
  }),
  b('qr_auth', 'QR authentication', 'Sign in by scanning a QR code.', 'Common', {
    globalKey: 'authentication.is_qr_auth_enabled',
    kinds: ['tv']
  }),
  b('favorites', 'Favorites', 'Favourites list.', 'Common', {
    globalKey: 'feature_flags.is_favorites_enabled'
  }),
  b('continue_watching', 'Continue Watching', 'Resume rail.', 'Common', {
    globalKey: 'feature_flags.is_continue_watching_enabled'
  }),
  b('buy_button', 'Buy button', 'Show the buy / subscribe button.', 'Common', {
    globalKey: 'subscription.show_buy_button'
  }),
  b('subscription_alerts', 'Subscription alerts', 'Prompt non-subscribers.', 'Common'),
  b('change_password', 'Change password', 'Offer change password.', 'Common', {
    kinds: ['web', 'mobile']
  }),
  b('tv_activation', 'TV activation', 'Activate via code on another device.', 'Common', {
    kinds: ['tv']
  }),
  b('settings_visible', 'Settings visibility', 'Show Settings.', 'Common', {
    globalKey: 'ui_settings.app.settings_screen'
  }),
  b('deeplink_tracking', 'Deeplink tracking', 'Track Roku deeplinks.', 'Roku', {
    platforms: ['roku'],
    default: false
  }),
  b('in_app_purchases', 'In-app purchases', 'Roku Pay purchases.', 'Roku', {
    platforms: ['roku'],
    default: false
  }),
  b('ssai_countdown', 'Server-side ad countdown', 'Show the ad countdown.', 'Roku', {
    platforms: ['roku']
  }),
  b('onboarding', 'Onboarding', 'Show onboarding.', 'Roku', {
    platforms: ['roku'],
    globalKey: 'feature_flags.is_onboarding_enabled'
  }),
  b('guest_mode', 'Guest mode', 'Allow guests.', 'Roku', {
    platforms: ['roku'],
    globalKey: 'authentication.is_guest_mode_enabled'
  }),
  n('epg_catchup_hours', 'Catch-up hours', 'Hours of catch-up available.', 24),
  n('epg_content_hours', 'EPG content hours', 'Hours of guide loaded.', 48),
  {
    key: 'epg_loading_text',
    label: 'Loading text',
    description: 'Shown while loading.',
    type: 'string',
    default: 'Loading guide…',
    section: 'Roku EPG',
    platforms: ['roku']
  },
  n('epg_rows', 'Number of rows', 'Visible channel rows.', 8),
  n('epg_channel_padding', 'Channel padding', 'Padding in px.', 12),
  b('epg_fill_empty_content', 'Fill empty content', 'Fill gaps with placeholders.', 'Roku EPG', {
    platforms: ['roku']
  }),
  b('epg_show_catchup', 'Catch-up program visibility', 'Show catch-up programmes.', 'Roku EPG', {
    platforms: ['roku']
  }),
  c('epg_time_bar_color', 'Time bar color', '#ff3b30'),
  c('epg_program_title_color', 'Program title color', '#ffffff')
]
