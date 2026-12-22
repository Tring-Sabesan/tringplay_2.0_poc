import { loadClientConfig } from "@tringplay/core";
import { notFound, redirect } from "next/navigation";

import { loadFeature } from "@/lib/load-feature";
import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  return pageMetadata({ path: "/register", title: "Create account" });
}

export default async function Page() {
  const auth = await loadFeature("authentication");
  if (!auth) notFound(); // This client did not enable authentication.
  const { auth: authConfig, legal } = loadClientConfig().client;
  const { methods } = authConfig;
  // No password method means there is no separate sign-up: the provider creates the account on first sign-in.
  if (!methods.includes("password")) redirect("/login");
  return (
    <auth.RegisterForm
      methods={methods}
      legalHrefs={{
        terms: legal.terms ? "/terms" : undefined,
        privacy: legal.privacy ? "/privacy" : undefined,
      }}
    />
  );
}
