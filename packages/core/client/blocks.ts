import type { FeatureKey } from "@tringplay/constants";

type BlockConfig<T extends string> = {
  type: T;
  enabled: boolean;
  order?: number;
  feature?: FeatureKey;
};

/** Visible block types: enabled, feature-gated, sorted by `order` (file order otherwise). */
export function pickBlocks<T extends string>(
  blocks: BlockConfig<T>[],
  features: Partial<Record<FeatureKey, boolean>>,
): T[] {
  return blocks
    .filter((b) => b.enabled && (!b.feature || features[b.feature] === true))
    .map((block, index) => ({ block, index }))
    .sort((a, b) => (a.block.order ?? 1000 + a.index) - (b.block.order ?? 1000 + b.index))
    .map(({ block }) => block.type);
}
