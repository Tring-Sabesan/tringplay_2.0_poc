import type { FieldDef } from '../types'
import { ls, nm, se, sw, tx } from './fields'

export const FEATURE_GROUPS = [
  { id: 'flags', label: 'General flags' },
  { id: 'auth', label: 'Authentication' },
  { id: 'subscription', label: 'Subscription' },
  { id: 'advertising', label: 'Advertising' },
  { id: 'drm', label: 'DRM' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'epg', label: 'EPG' },
  { id: 'app', label: 'Application settings' },
  { id: 'custom', label: 'Custom UI' }
] as const

const F = 'flags',
  FF = 'feature_flags.'
const flag = (k: string, label: string, d: string, section: string, def = false, o: Partial<FieldDef> = {}) => sw(FF + k, label, d, F, { section, default: def, kind: 'capability', ...o })

const flags: FieldDef[] = [
  flag('is_search_enabled', 'Search', 'Enable content search.', 'Discovery', true),
  flag('is_recommended_enabled', 'Recommended content', 'Show personalised recommendations.', 'Discovery'),
  flag('is_favorites_enabled', 'Favorites', 'Let viewers save favourites.', 'Discovery', true),
  flag('is_continue_watching_enabled', 'Continue Watching', 'Resume playback where viewers left off.', 'Discovery', true),
  flag('is_advertising_enabled', 'Advertising', 'Enable ad playback. Unlocks advertising settings.', 'Monetization'),
  flag('is_subscription_enabled', 'Subscription', 'Enable paid subscriptions. Unlocks subscription settings.', 'Monetization'),
  flag('is_guest_streaming_enabled', 'Guest streaming', 'Allow playback without signing in.', 'Playback'),
  flag('is_downloads_enabled', 'Downloads', 'Offline downloads (mobile only).', 'Playback', false, {
    platforms: ['android_mobile', 'ios']
  }),
  flag('is_drm_enabled', 'DRM', 'Protect streams with DRM. Unlocks DRM settings.', 'Playback'),
  flag('is_motion_thumbnails_enabled', 'Motion thumbnails', 'Animated previews on cards.', 'Playback', false, { platforms: ['web', 'android_tv', 'fire_tv', 'tvos', 'samsung', 'lg', 'vizio'] }),
  flag('is_epg_enabled', 'EPG', 'Electronic programme guide. Unlocks EPG settings.', 'Playback'),
  flag('is_analytics_enabled', 'Analytics', 'Collect usage analytics. Unlocks analytics providers.', 'Insights'),
  flag('is_crash_analytics_enabled', 'Crash analytics', 'Report crashes.', 'Insights'),
  flag('is_onboarding_enabled', 'Onboarding screen', 'Show onboarding on first launch.', 'Experience', true),
  flag('is_profiles_enabled', 'Profiles', 'Multiple viewer profiles per account.', 'Experience'),
  flag('is_content_sharing_enabled', 'Content sharing', 'Share links to content.', 'Experience', false, { platforms: ['web', 'android_mobile', 'ios'] }),
  flag('is_multi_language_enabled', 'Multi-language support', 'Localised UI and metadata.', 'Experience'),
  flag('is_google_captcha_enabled', 'Google CAPTCHA', 'Protect sign-up with CAPTCHA (web only).', 'Experience', false, { platforms: ['web'] })
]

const A = 'authentication.',
  AUTH = 'auth'
const dA = { dependsOn: 'authentication.is_auth_enabled' }
const auth: FieldDef[] = [
  sw(A + 'is_auth_enabled', 'Authentication', 'Require viewer accounts.', AUTH, {
    section: 'Authentication',
    kind: 'capability',
    default: true
  }),
  sw(A + 'is_federated_identity_ui_enabled', 'Federated identity UI', 'Show federated identity sign-in UI.', AUTH, { section: 'Authentication', kind: 'capability', ...dA }),
  sw(A + 'is_qr_auth_enabled', 'QR authentication', 'Sign in on TV by scanning a QR code.', AUTH, {
    section: 'Authentication',
    kind: 'capability',
    ...dA
  }),
  sw(A + 'is_guest_mode_enabled', 'Guest mode', 'Let viewers continue as guests.', AUTH, {
    section: 'Authentication',
    kind: 'capability',
    ...dA
  }),
  sw(A + 'is_social_login_enabled', 'Social login', 'Enable social sign-in. Unlocks providers below.', AUTH, { section: 'Authentication', kind: 'capability', ...dA }),
  sw(A + 'show_sign_in_button', 'Sign-in button', 'Show the Sign in button.', AUTH, {
    section: 'UI visibility',
    kind: 'visibility',
    default: true,
    ...dA
  }),
  sw(A + 'show_sign_up_button', 'Sign-up button', 'Show the Sign up button.', AUTH, {
    section: 'UI visibility',
    kind: 'visibility',
    default: true,
    ...dA
  }),
  sw(A + 'show_mobile_field', 'Mobile number field', 'Show mobile number on sign-up.', AUTH, {
    section: 'UI visibility',
    kind: 'visibility',
    ...dA
  }),
  ...(['google', 'facebook', 'twitter', 'apple'] as const).map((p) =>
    sw(`${A}social.${p}`, p[0].toUpperCase() + p.slice(1), `Allow sign-in with ${p}.`, AUTH, {
      section: 'Social providers',
      dependsOn: A + 'is_social_login_enabled'
    })
  ),
  sw(A + 'qr.show_registration_code', 'Show registration code', 'Display the text code beside the QR.', AUTH, { section: 'QR settings', default: true, dependsOn: A + 'is_qr_auth_enabled' }),
  nm(A + 'qr.refresh_interval', 'QR refresh interval (s)', 'How often the QR code is regenerated.', AUTH, 60, { section: 'QR settings', min: 5, max: 600, dependsOn: A + 'is_qr_auth_enabled' }),
  sw(A + 'qr.show_image', 'Show QR image', 'Display the QR image.', AUTH, {
    section: 'QR settings',
    default: true,
    dependsOn: A + 'is_qr_auth_enabled'
  }),
  tx(A + 'qr.activation_url', 'Activation URL', 'Where viewers enter the registration code.', AUTH, { section: 'QR settings', url: true, required: true, dependsOn: A + 'is_qr_auth_enabled' }),
  tx(A + 'qr.image_url', 'QR image URL', 'Custom QR image endpoint.', AUTH, {
    section: 'QR settings',
    url: true,
    advanced: true,
    dependsOn: A + 'is_qr_auth_enabled'
  }),
  se(A + 'qr.code_type', 'QR code type', 'Dynamic codes rotate; static codes do not.', AUTH, ['dynamic', 'static'], 'dynamic', { section: 'QR settings', advanced: true, dependsOn: A + 'is_qr_auth_enabled' })
]

const S = 'subscription.',
  SUB = 'subscription',
  dS = { dependsOn: FF + 'is_subscription_enabled' }
const subscription: FieldDef[] = [
  tx(S + 'product_id', 'Product ID', 'Default store product identifier.', SUB, {
    section: 'Monetization',
    required: true,
    kind: 'capability',
    ...dS
  }),
  tx(S + 'product_ids.development', 'Product ID · development', 'Environment-specific product ID.', SUB, { section: 'Environment product IDs', advanced: true, ...dS }),
  tx(S + 'product_ids.staging', 'Product ID · staging', 'Environment-specific product ID.', SUB, {
    section: 'Environment product IDs',
    advanced: true,
    ...dS
  }),
  tx(S + 'product_ids.production', 'Product ID · production', 'Environment-specific product ID.', SUB, { section: 'Environment product IDs', advanced: true, ...dS }),
  sw(S + 'disable_buy_button', 'Disable buy button', 'Keep the button visible but inactive.', SUB, {
    section: 'Monetization',
    kind: 'capability',
    ...dS
  }),
  tx(S + 'buy_button_alert', 'Buy button alert', 'Message shown when the buy button is tapped while disabled.', SUB, { section: 'Messages', ...dS }),
  tx(S + 'alert_message', 'Subscription alert message', 'Prompt shown to non-subscribers.', SUB, {
    section: 'Messages',
    default: 'Subscribe to watch this content.',
    ...dS
  }),
  sw(S + 'show_buy_button', 'Show buy / Subscribe button', 'UI visibility only. Hiding it does not disable subscriptions.', SUB, { section: 'UI visibility', kind: 'visibility', default: true })
]

const AD = 'advertising.',
  dAd = { dependsOn: FF + 'is_advertising_enabled' }
const advertising: FieldDef[] = [
  se(AD + 'config_level', 'Ad configuration level', 'Where ad rules are resolved.', 'advertising', ['global', 'client', 'platform'], 'client', dAd),
  se(AD + 'delivery_method', 'Ad delivery method', 'Client-side or server-side ad insertion.', 'advertising', ['CSAI', 'SSAI', 'CSAI+SSAI'], 'CSAI', dAd),
  se(AD + 'ssai_provider', 'SSAI provider', 'Server-side ad insertion vendor.', 'advertising', ['none', 'mediatailor', 'yospace'], 'none', { advanced: true, ...dAd }),
  tx(AD + 'csai_tag_url', 'CSAI ad tag URL', 'VAST/VMAP tag for client-side ads.', 'advertising', {
    url: true,
    ...dAd
  }),
  ls(AD + 'targeting_keys', 'Ad targeting keys', 'Comma-separated key names passed to the ad server.', 'advertising', [], dAd),
  tx(AD + 'drm_token_endpoint', 'DRM token endpoint', 'Token service for protected ad streams.', 'advertising', { url: true, advanced: true, ...dAd })
]

const D = 'drm.',
  dD = { dependsOn: FF + 'is_drm_enabled' }
const drm: FieldDef[] = [
  tx(D + 'config_id', 'Configuration ID', 'DRM configuration identifier.', 'drm', {
    required: true,
    ...dD
  }),
  tx(D + 'live_media_id', 'Live media ID', 'Media ID for live DRM streams.', 'drm', dD),
  tx(D + 'playlist_id', 'Playlist ID', 'Playlist used for DRM content.', 'drm', dD),
  tx(D + 'policy_id', 'Policy ID', 'Licence policy identifier.', 'drm', { required: true, ...dD })
]

const dAn = { dependsOn: FF + 'is_analytics_enabled' }
const analytics: FieldDef[] = [
  sw('analytics.adobe_enabled', 'Adobe Analytics', 'Send events to Adobe.', 'analytics', dAn),
  sw('analytics.appsflyer_enabled', 'AppsFlyer', 'Attribution via AppsFlyer.', 'analytics', dAn),
  sw('analytics.google_analytics_enabled', 'Google Analytics', 'Send events to Google Analytics.', 'analytics', dAn)
]

const E = 'epg.',
  dE = { dependsOn: FF + 'is_epg_enabled' }
const epg: FieldDef[] = [
  nm(E + 'max_days', 'Maximum days', 'Days of guide data to show.', 'epg', 7, {
    min: 1,
    max: 30,
    ...dE
  }),
  nm(E + 'max_rows', 'Maximum rows', 'Channels visible at once.', 'epg', 10, {
    min: 1,
    max: 50,
    ...dE
  }),
  se(E + 'time_format', 'Time format', '12 or 24 hour clock.', 'epg', ['12h', '24h'], '12h', dE),
  nm(E + 'display_hours', 'Display hours', 'Hours visible in the grid.', 'epg', 3, {
    min: 1,
    max: 12,
    ...dE
  }),
  tx(E + 'no_program_message', 'No-program message', 'Shown when a channel has no schedule.', 'epg', { default: 'No programme information', ...dE }),
  tx(E + 'empty_slot_message', 'Empty-slot message', 'Shown for gaps in the schedule.', 'epg', {
    default: 'Programming to be announced',
    ...dE
  }),
  tx(E + 'disabled_message', 'Disabled-feature message', 'Shown when EPG is turned off.', 'epg', {
    section: 'When disabled',
    default: 'The guide is not available.'
  })
]

const U = 'ui_settings.app.'
const app: FieldDef[] = [
  sw(U + 'legal_information', 'Legal information', 'Show the legal information entry.', 'app', {
    section: 'Legal',
    kind: 'visibility',
    default: true
  }),
  sw(U + 'privacy_policy', 'Privacy Policy', 'Show Privacy Policy link.', 'app', {
    section: 'Legal',
    kind: 'visibility',
    default: true
  }),
  sw(U + 'terms_of_use', 'Terms of Use', 'Show Terms of Use link.', 'app', {
    section: 'Legal',
    kind: 'visibility',
    default: true
  }),
  sw(U + 'settings_screen', 'Settings screen', 'Show the Settings screen.', 'app', {
    section: 'Screens',
    kind: 'visibility',
    default: true
  }),
  sw(U + 'switch_profile', 'Switch profile', 'Show the Switch Profile entry.', 'app', {
    section: 'Screens',
    kind: 'visibility',
    dependsOn: FF + 'is_profiles_enabled'
  }),
  sw(U + 'stream_over_wifi', 'Stream over Wi-Fi only', 'Offer the Wi-Fi only option.', 'app', {
    section: 'Playback',
    kind: 'visibility'
  }),
  se(U + 'video_quality', 'Video quality', 'Default quality preset.', 'app', ['auto', 'low', 'medium', 'high'], 'auto', { section: 'Playback' }),
  sw(U + 'autoplay', 'Autoplay', 'Start the next item automatically.', 'app', {
    section: 'Playback',
    default: true
  }),
  sw(U + 'export_account', 'Export account', 'Offer account data export.', 'app', {
    section: 'Account',
    kind: 'visibility'
  }),
  sw(U + 'delete_account', 'Delete account', 'Offer account deletion.', 'app', {
    section: 'Account',
    kind: 'visibility'
  })
]

const custom: FieldDef[] = (['scoreboard', 'sponsor_banner', 'custom_banner'] as const).flatMap((c) => {
  const P = `ui_settings.custom.${c}.`,
    section = c.replace('_', ' ').replace(/^./, (m) => m.toUpperCase())
  return [
    sw(P + 'enabled', 'Enabled', `Show the ${section.toLowerCase()}.`, 'custom', {
      section,
      kind: 'visibility'
    }),
    se(P + 'position', 'Position', 'Where it appears.', 'custom', ['top', 'below_hero', 'bottom'], 'below_hero', { section, dependsOn: P + 'enabled' }),
    tx(P + 'image_url', 'Image URL', 'Banner or logo image.', 'custom', {
      section,
      url: true,
      dependsOn: P + 'enabled'
    }),
    tx(P + 'redirect_url', 'Redirect URL', 'Where a click leads.', 'custom', {
      section,
      url: true,
      dependsOn: P + 'enabled'
    }),
    tx(P + 'alt_text', 'Alt text', 'Accessible description.', 'custom', {
      section,
      advanced: true,
      dependsOn: P + 'enabled'
    })
  ]
})

export const FEATURE_FIELDS: FieldDef[] = [...flags, ...auth, ...subscription, ...advertising, ...drm, ...analytics, ...epg, ...app, ...custom]
