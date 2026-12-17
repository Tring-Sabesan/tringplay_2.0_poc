import { loadClientConfig } from "@tringplay/core";
import { notFound } from "next/navigation";

import { loadFeature } from "@/lib/load-feature";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page() {
  const auth = await loadFeature("authentication");
  if (!auth) notFound(); // This client did not enable authentication.
  const { methods } = loadClientConfig().client.auth;
  return <auth.LoginForm methods={methods} />;
}
