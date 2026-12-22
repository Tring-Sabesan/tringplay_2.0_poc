import { notFound } from "next/navigation";

import type { PreviewKind } from "@/showcase/types";

type Params = Promise<{ kind: string; variant: string }>;

/** One variant of one component, rendered for the showcase iframes. Dev-only like the showcase itself. */
export async function generateStaticParams() {
  if (process.env.NODE_ENV !== "production") {
    const [{ previewParams }, { loadShowcaseClients }] = await Promise.all([
      import("@/showcase/constants"),
      import("@/showcase/load-clients"),
    ]);
    return previewParams(loadShowcaseClients().map((c) => c.client.id));
  }
  return [{ kind: "header", variant: "classic" }];
}

export default async function PreviewRoute({ params }: Readonly<{ params: Params }>) {
  // Read the params first in every environment, like the other dynamic routes, so the shell can build.
  const { kind, variant } = await params;
  if (process.env.NODE_ENV !== "production") {
    const [{ PreviewPage }, { loadShowcaseClients }] = await Promise.all([
      import("@/showcase/preview-page"),
      import("@/showcase/load-clients"),
    ]);
    return (
      <PreviewPage kind={kind as PreviewKind} variant={variant} clients={loadShowcaseClients()} />
    );
  }
  notFound();
}
