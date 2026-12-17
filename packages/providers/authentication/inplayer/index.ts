import { NotImplementedError } from "@tringplay/utilities";

import type { AuthProvider } from "@tringplay/types";

/** Identifies this module in per-client bundle checks (scripts/analyze-bundle.ts). */
export const MODULE_ID = "tp-module:providers/authentication/inplayer";

export function createAdapter(): AuthProvider {
  throw new NotImplementedError("InPlayer authentication adapter");
}

export function createSubscriptionAdapter(): never {
  throw new NotImplementedError("inplayer subscription adapter");
}
