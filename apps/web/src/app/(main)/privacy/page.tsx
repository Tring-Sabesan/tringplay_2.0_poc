import { LegalDocument } from "@tringplay/components/legal";
import { loadClientConfig } from "@tringplay/core";
import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  return pageMetadata({ path: "/privacy", title: "Privacy policy" });
}

export default function Page() {
  const doc = loadClientConfig().client.legal.privacy;
  if (!doc) notFound(); // This client has no Privacy policy.
  return <LegalDocument doc={doc} />;
}
