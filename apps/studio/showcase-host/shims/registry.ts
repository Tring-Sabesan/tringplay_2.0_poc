// Stands in for the web app's generated `@generated/registry`. The previews pass every client in explicitly,
// so nothing is loaded from here; the empty registries just mean "no feature or provider modules".
import { sampleClientRaw } from '../clients'

export const CLIENT_ID = 'app-config'
export const clientRaw = sampleClientRaw()
type ModuleLoader = () => Promise<{ MODULE_ID: string }>
export const featureRegistry: Record<string, ModuleLoader> = {}
export const providerRegistry: Record<string, ModuleLoader> = {}
export const providerOptions = {}
