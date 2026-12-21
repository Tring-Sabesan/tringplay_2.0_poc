import type {
  ContentKind,
  DetailBlockType,
  DetailHeight,
  DetailLayout,
} from "@tringplay/constants";
import type { ClientConfig } from "@tringplay/schemas";

import { pickBlocks } from "./blocks";

export type DetailsView = {
  layout: DetailLayout;
  height: DetailHeight;
  /** Visible block types: enabled, feature-gated, sorted by `order`. */
  blocks: DetailBlockType[];
  relatedTitle?: string;
  back: { label: string; href: string };
};

export function getDetailsView({ client, features }: ClientConfig, kind: ContentKind): DetailsView {
  const { layout, height, blocks, relatedTitle } = client.details[kind];
  return {
    layout,
    height,
    relatedTitle,
    back: client.details.back,
    blocks: pickBlocks(blocks, features),
  };
}
