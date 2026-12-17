import { LegalDocument } from "@tringplay/components/legal";
import { loadClientConfig } from "@tringplay/core";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  const doc = loadClientConfig().client.legal.privacy;
  if (!doc) notFound(); // This client has no Privacy policy.
  return <LegalDocument doc={doc} />;
}
