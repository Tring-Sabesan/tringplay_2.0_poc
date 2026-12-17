import { notFound } from "next/navigation";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "TringPlay design showcase" };

/** Dev-only variant playground. Production builds return 404 and do not bundle the showcase. */
export default async function DesignShowcasePage() {
  if (process.env.NODE_ENV !== "production") {
    const { ShowcasePage } = await import("@/showcase/showcase-page");
    return <ShowcasePage />;
  }
  notFound();
}
