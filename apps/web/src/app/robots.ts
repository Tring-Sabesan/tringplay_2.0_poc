import { PRIVATE_PATHS } from "@tringplay/constants";
import { buildRobots, loadClientConfig } from "@tringplay/core";

import type { MetadataRoute } from "next";

/** /robots.txt for this client's domain: private pages disallowed, the sitemap listed, and everything closed on non-production sites. */
export default function robots(): MetadataRoute.Robots {
  return buildRobots(loadClientConfig(), PRIVATE_PATHS);
}
