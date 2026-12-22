export const CATEGORIES = ['Entertainment','Kids','News','Sports','Movies','TV & Live Television','Education','Music','Religious / Spiritual','General Entertainment'] as const
export type Category = (typeof CATEGORIES)[number]

export const PLATFORMS = ['Web','Samsung','LG','Vizio','Android Mobile','Android TV','Fire TV','iOS','tvOS','Roku'] as const

export interface ProviderOption { id: string; label: string }
export const MEDIA_PROVIDERS: ProviderOption[] = [{ id:'jwplayer', label:'JW Player' },{ id:'streamamg', label:'StreamAMG' },{ id:'custom_api', label:'Custom API' }]
export const AUTH_PROVIDERS: ProviderOption[] = [{ id:'inplayer', label:'InPlayer' },{ id:'cleeng', label:'Cleeng' },{ id:'custom_auth', label:'Custom Authentication' }]
export const EXTRA_PROVIDERS: Record<string, ProviderOption[]> = {
  CMS: [{ id:'contentful', label:'Contentful' },{ id:'strapi', label:'Strapi' }],
  Subscription: [{ id:'inplayer_sub', label:'InPlayer Subscriptions' },{ id:'cleeng_sub', label:'Cleeng Subscriptions' }],
  Advertising: [{ id:'google_ima', label:'Google IMA' },{ id:'freewheel', label:'FreeWheel' }],
  Analytics: [{ id:'ga', label:'Google Analytics' },{ id:'adobe', label:'Adobe Analytics' },{ id:'appsflyer', label:'AppsFlyer' }],
}
