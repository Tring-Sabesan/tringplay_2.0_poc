import type { PlayerBlockType } from "@tringplay/constants";
import type { ClientConfig } from "@tringplay/schemas";

import { pickBlocks } from "./blocks";

export type PlayerView = {
  autoplay: boolean;
  backLabel: string;
  blocks: PlayerBlockType[];
  relatedTitle?: string;
};

export function getPlayerView({ client, features }: ClientConfig): PlayerView {
  const { autoplay, backLabel, blocks, relatedTitle } = client.player;
  return { autoplay, backLabel, relatedTitle, blocks: pickBlocks(blocks, features) };
}
