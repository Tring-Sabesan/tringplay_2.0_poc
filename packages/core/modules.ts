import { featureRegistry, providerOptions, providerRegistry } from "@generated/registry";
import { NotImplementedError } from "@tringplay/utilities";

import type { FeatureKey } from "@tringplay/constants";
import type { ProviderContracts } from "@tringplay/types";

type ModuleLoader = () => Promise<{ MODULE_ID: string }>;

/**
 * Loads this client's enabled feature modules and selected provider adapters and returns their ids.
 * The registry is generated per client, so modules the client does not use are never imported.
 */
export async function loadEnabledModules(): Promise<string[]> {
  const loaders: ModuleLoader[] = [
    ...Object.values(featureRegistry),
    ...Object.values(providerRegistry),
  ];
  const modules = await Promise.all(loaders.map((load) => load()));
  return modules.map((m) => m.MODULE_ID);
}

/**
 * Subscription adapters live in the authentication provider's module (one vendor, one module), so
 * that module exports a second factory next to `createAdapter`.
 */
const FACTORY_NAMES = {
  authentication: "createAdapter",
  media: "createAdapter",
  subscription: "createSubscriptionAdapter",
  payment: "createAdapter",
} as const satisfies Record<keyof ProviderContracts, string>;

/**
 * Creates the adapter this client selected for a provider category, or `null` when the client
 * selected none. The adapter module is only in the bundle when the client's providers.json picks it.
 */
export async function createProvider<K extends keyof ProviderContracts>(
  category: K,
): Promise<ProviderContracts[K] | null> {
  const loaders: Partial<Record<string, () => Promise<unknown>>> = providerRegistry;
  const load = loaders[category];
  if (!load) return null;
  // The generated registry only contains adapters written against this category's contract.
  const mod = (await load()) as Record<
    string,
    ((options?: unknown) => ProviderContracts[K]) | undefined
  >;
  const factory = mod[FACTORY_NAMES[category]];
  if (!factory) throw new NotImplementedError(`${category} adapter`);
  const options: Record<string, unknown> = providerOptions;
  return factory(options[category]);
}

/**
 * Loads a feature module if this client enabled it, else `null`. Callers type the result with a
 * type-only import of the feature (erased at build time, so it never pulls the feature in).
 */
export async function loadFeatureModule(key: FeatureKey): Promise<unknown> {
  const loaders: Partial<Record<FeatureKey, () => Promise<unknown>>> = featureRegistry;
  const load = loaders[key];
  return load ? load() : null;
}
