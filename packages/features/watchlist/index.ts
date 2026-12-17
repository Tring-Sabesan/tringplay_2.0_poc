import { NotImplementedError } from "@tringplay/utilities";

/** Identifies this module in per-client bundle checks (scripts/analyze-bundle.ts). */
export const MODULE_ID = "tp-module:features/watchlist";

export function initFeature(): never {
  throw new NotImplementedError("features/watchlist");
}
