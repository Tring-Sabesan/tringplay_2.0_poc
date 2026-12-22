import { notFound } from "next/navigation";

import { loadFeature } from "@/lib/load-feature";
import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  return pageMetadata({ path: "/purchases", title: "Plans & purchases" });
}

export default async function PurchasesPage() {
  const [subscriptions, purchases] = await Promise.all([
    loadFeature("subscriptions"),
    loadFeature("purchases"),
  ]);
  if (!subscriptions && !purchases) notFound(); // This client has neither feature.
  return (
    <div className="mx-auto max-w-[1100px] px-[clamp(16px,3vw,44px)] py-8 pb-16">
      <h1 className="text-[clamp(24px,3vw,32px)] font-extrabold tracking-tight">
        Plans &amp; purchases
      </h1>
      <p className="mt-1.5 mb-6 text-sm text-muted-foreground">
        Subscribe, or buy titles one at a time.
      </p>
      <div className="grid gap-10">
        {subscriptions && (
          <section id="plans" aria-label="Plans" className="scroll-mt-20">
            <h2 className="mb-3 text-[19px] font-extrabold tracking-tight">Plans</h2>
            <subscriptions.PlansPanel />
          </section>
        )}
        {purchases && (
          <section id="purchases" aria-label="Purchases" className="scroll-mt-20">
            <purchases.PurchasesPanel />
          </section>
        )}
      </div>
    </div>
  );
}
