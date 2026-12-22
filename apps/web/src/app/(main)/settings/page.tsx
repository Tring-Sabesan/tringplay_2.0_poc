import { SettingsPanel } from "@tringplay/components/settings";
import { loadClientConfig } from "@tringplay/core";

import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  return pageMetadata({ path: "/settings", title: "Settings" });
}

export default function SettingsPage() {
  const { settings } = loadClientConfig().client;
  return (
    <div className="mx-auto max-w-[720px] px-[clamp(16px,3vw,44px)] py-8 pb-16">
      <h1 className="text-[clamp(24px,3vw,32px)] font-extrabold tracking-tight">Settings</h1>
      <p className="mt-1.5 mb-6 text-sm text-muted-foreground">Choose how you watch and browse.</p>
      <SettingsPanel sections={settings.sections} />
    </div>
  );
}
