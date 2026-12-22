import type { FieldDef } from '../types'
import { se, tx } from './fields'

export interface ProviderDef {
  id: string
  kind: 'media' | 'auth'
  label: string
  fields: FieldDef[]
}
const P = 'provider'
const mk = (id: string, fields: FieldDef[]): FieldDef[] => fields.map((f) => ({ ...f, providers: [id], group: P }))

export const PROVIDERS: ProviderDef[] = [
  {
    id: 'jwplayer',
    kind: 'media',
    label: 'JW Player',
    fields: mk('jwplayer', [
      tx('jwplayer.config_id', 'Configuration ID', 'JW Player configuration identifier.', P, {
        required: true
      }),
      tx('jwplayer.site_id', 'Site ID', 'JW Platform site ID.', P, { advanced: true })
    ])
  },
  {
    id: 'streamamg',
    kind: 'media',
    label: 'StreamAMG',
    fields: mk('streamamg', [
      tx('streamamg.partner_id', 'Partner ID', 'StreamAMG partner identifier.', P, {
        required: true
      }),
      tx('streamamg.entry_point_url', 'Entry point URL', 'Content API entry point.', P, {
        required: true,
        url: true
      }),
      tx('streamamg.player_id', 'Player ID', 'Player profile.', P, { advanced: true })
    ])
  },
  {
    id: 'custom_api',
    kind: 'media',
    label: 'Custom API',
    fields: mk('custom_api', [
      tx('custom_api.base_url', 'Base API URL', 'Root of your content API.', P, {
        required: true,
        url: true
      }),
      tx('custom_api.endpoints.home', 'Home endpoint', 'Path for home content.', P, {
        required: true,
        section: 'Endpoints',
        default: '/home'
      }),
      tx('custom_api.endpoints.details', 'Details endpoint', 'Path for item details.', P, {
        required: true,
        section: 'Endpoints',
        default: '/items/{id}'
      }),
      tx('custom_api.endpoints.search', 'Search endpoint', 'Path for search.', P, {
        section: 'Endpoints',
        default: '/search'
      }),
      tx('custom_api.endpoints.live', 'Live endpoint', 'Path for live channels.', P, {
        section: 'Endpoints',
        advanced: true
      })
    ])
  },
  {
    id: 'inplayer',
    kind: 'auth',
    label: 'InPlayer',
    fields: mk('inplayer', [tx('authentication.inplayer.merchant_uuid', 'Merchant UUID', 'InPlayer merchant identifier.', P, { required: true }), se('authentication.inplayer.environment', 'Environment', 'InPlayer environment.', P, ['sandbox', 'production'], 'sandbox')])
  },
  {
    id: 'cleeng',
    kind: 'auth',
    label: 'Cleeng',
    fields: mk('cleeng', [
      tx('authentication.cleeng.publisher_id', 'Publisher ID', 'Cleeng publisher identifier.', P, {
        required: true
      }),
      se('authentication.cleeng.environment', 'Environment', 'Cleeng environment.', P, ['sandbox', 'production'], 'sandbox'),
      tx('authentication.cleeng.offer_id', 'Default offer ID', 'Offer used by the buy button.', P, {
        advanced: true
      })
    ])
  },
  {
    id: 'custom_auth',
    kind: 'auth',
    label: 'Custom Authentication',
    fields: mk('custom_auth', [
      tx('authentication.custom_auth.base_url', 'Auth base URL', 'Root of your auth service.', P, {
        required: true,
        url: true
      }),
      tx('authentication.custom_auth.login_endpoint', 'Login endpoint', 'Path for sign-in.', P, {
        default: '/login'
      }),
      tx('authentication.custom_auth.register_endpoint', 'Register endpoint', 'Path for sign-up.', P, { default: '/register' }),
      tx('authentication.custom_auth.refresh_endpoint', 'Token refresh endpoint', 'Path for refresh.', P, { advanced: true, default: '/refresh' })
    ])
  }
]

export const LAMBDA_FIELDS: FieldDef[] = (['config', 'content', 'search', 'auth'] as const).map((k) => tx(`lambdaEndpoints.${k}`, `${k[0].toUpperCase()}${k.slice(1)} endpoint`, `Delivery endpoint for ${k} requests.`, 'endpoints', { url: true, section: 'Delivery endpoints' }))
