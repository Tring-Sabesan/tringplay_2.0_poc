import { LegalDocument } from "@tringplay/components/legal";
import { loadClientConfig } from "@tringplay/core";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of use" };

export default function Page() {
  const doc = loadClientConfig().client.legal.terms;
  if (!doc) notFound(); // This client has no Terms of use.
  return <LegalDocument doc={doc} />;
}
