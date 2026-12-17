import { NotImplementedError } from "@tringplay/utilities";

import type { PaymentProvider } from "@tringplay/types";

/** Identifies this module in per-client bundle checks (scripts/analyze-bundle.ts). */
export const MODULE_ID = "tp-module:providers/payment/cleeng";

export function createAdapter(): PaymentProvider {
  throw new NotImplementedError("cleeng payment adapter");
}
