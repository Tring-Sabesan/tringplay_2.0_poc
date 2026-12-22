import { LegalDocument } from "@tringplay/components/legal";
import { loadClientConfig } from "@tringplay/core";
import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  return pageMetadata({ path: "/terms", title: "Terms of use" });
}

export default function Page() {
  const doc = loadClientConfig().client.legal.terms;
  if (!doc) notFound(); // This client has no Terms of use.
  return <LegalDocument doc={doc} />;
}
