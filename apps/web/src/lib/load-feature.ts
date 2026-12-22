import { loadFeatureModule } from "@tringplay/core";

// Type-only imports are erased at build time, so they never pull a feature into a client that did not enable it.
import type * as Authentication from "@tringplay/features/authentication";
import type * as ContinueWatching from "@tringplay/features/continue-watching";
import type * as Notifications from "@tringplay/features/notifications";
import type * as Purchases from "@tringplay/features/purchases";
import type * as Recommendations from "@tringplay/features/recommendations";
import type * as Search from "@tringplay/features/search";
import type * as Shorts from "@tringplay/features/shorts";
import type * as Subscriptions from "@tringplay/features/subscriptions";

type FeatureModules = {
  authentication: typeof Authentication;
  continueWatching: typeof ContinueWatching;
  notifications: typeof Notifications;
  purchases: typeof Purchases;
  recommendations: typeof Recommendations;
  search: typeof Search;
  shorts: typeof Shorts;
  subscriptions: typeof Subscriptions;
};

/** Returns the feature's module, or `null` when this client did not enable it. */
export async function loadFeature<K extends keyof FeatureModules>(
  key: K,
): Promise<FeatureModules[K] | null> {
  // The generated registry maps each key to that feature's module, so the cast matches FeatureModules.
  return (await loadFeatureModule(key)) as FeatureModules[K] | null;
}
