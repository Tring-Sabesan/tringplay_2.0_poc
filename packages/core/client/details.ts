import type { ContentKind, DetailBlockType, DetailLayout } from "@tringplay/constants";
import type { ClientConfig } from "@tringplay/schemas";

import { pickBlocks } from "./blocks";

export type DetailsView = {
  layout: DetailLayout;
  /** Visible block types: enabled, feature-gated, sorted by `order`. */
  blocks: DetailBlockType[];
  relatedTitle?: string;
  back: { label: string; href: string };
};

export function getDetailsView({ client, features }: ClientConfig, kind: ContentKind): DetailsView {
  const { layout, blocks, relatedTitle } = client.details[kind];
  return {
    layout,
    relatedTitle,
    back: client.details.back,
    blocks: pickBlocks(blocks, features),
  };
}
