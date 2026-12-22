import { NotImplementedError } from "@tringplay/utilities";

/** Identifies this module in per-client bundle checks (scripts/analyze-bundle.ts). */
export const MODULE_ID = "tp-module:providers/media/streamamg";

export function createAdapter(): never {
  throw new NotImplementedError("providers/media/streamamg");
}
