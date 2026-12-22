import type { FieldDef } from '../types'
import { ls, se, sw, tx } from './fields'

export const LANGUAGES = ['en', 'es', 'fr', 'de', 'pt', 'ar', 'hi', 'ta'] as const
const G = 'general'

export const GENERAL_FIELDS: FieldDef[] = [
  se('common.default_language', 'Default language', 'Fallback language.', G, LANGUAGES, 'en', {
    section: 'Localisation',
    required: true
  }),
  ls('common.supported_languages', 'Supported languages', 'Comma-separated language codes.', G, ['en'], { section: 'Localisation', required: true }),
  se('common.environment', 'Environment type', 'Deployment environment.', G, ['development', 'staging', 'production'], 'development', { section: 'Application' }),
  se('common.media_provider', 'Media provider', 'Source of video content. Change it on the Providers page.', G, ['jwplayer', 'streamamg', 'custom_api'], 'jwplayer', { section: 'Application' }),
  se('common.authentication_type', 'Authentication type', 'Account provider. Change it on the Providers page.', G, ['inplayer', 'cleeng', 'custom_auth'], 'inplayer', { section: 'Application' }),
  se('common.subscription_type', 'Subscription type', 'Business model.', G, ['none', 'svod', 'tvod', 'avod', 'hybrid'], 'none', { section: 'Application' }),
  sw('common.is_client_active', 'Client active', 'Inactive clients stop receiving configuration.', G, { section: 'Application', default: true }),
  tx('common.custom_base_api_url', 'Custom base API URL', 'Overrides the default API host.', G, {
    section: 'Application',
    url: true
  }),
  {
    key: 'common.privacy_policy_urls',
    label: 'Privacy Policy URLs',
    description: 'One URL per supported language.',
    type: 'localized',
    control: 'localized',
    default: {},
    group: G,
    section: 'Legal documents'
  },
  {
    key: 'common.terms_of_use_urls',
    label: 'Terms of Use URLs',
    description: 'One URL per supported language.',
    type: 'localized',
    control: 'localized',
    default: {},
    group: G,
    section: 'Legal documents'
  },
  tx('common.share_link', 'Share link', 'Base URL used when sharing content.', G, {
    section: 'Application data',
    url: true
  }),
  tx('common.support_email', 'Support email', 'Shown in the support screen.', G, {
    section: 'Application data',
    email: true
  }),
  se('common.support_email_type', 'Support email type', 'How the support link opens.', G, ['mailto', 'form', 'none'], 'mailto', { section: 'Application data' })
]
