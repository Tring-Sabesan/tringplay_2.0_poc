import { notFound } from "next/navigation";

import { loadFeature } from "@/lib/load-feature";
import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  return pageMetadata({ path: "/profile", title: "Profile" });
}

export default async function ProfilePage() {
  const auth = await loadFeature("authentication");
  if (!auth) notFound(); // This client did not enable authentication.
  return (
    <div className="mx-auto max-w-[720px] px-[clamp(16px,3vw,44px)] py-8 pb-16">
      <h1 className="text-[clamp(24px,3vw,32px)] font-extrabold tracking-tight">Profile</h1>
      <p className="mt-1.5 mb-6 text-sm text-muted-foreground">Your account details.</p>
      <auth.ProfilePanel />
    </div>
  );
}
