import { createProvider } from "@tringplay/core";
import { NotImplementedError } from "@tringplay/utilities";

import type { Plan, Subscription, SubscriptionProvider } from "@tringplay/types";

async function provider(): Promise<SubscriptionProvider> {
  const p = await createProvider("subscription");
  if (!p) throw new NotImplementedError("No subscription provider is selected in providers.json");
  return p;
}

export const fetchPlans = async (): Promise<Plan[]> => (await provider()).getPlans();
export const fetchSubscription = async (): Promise<Subscription | null> =>
  (await provider()).getSubscription();
export const subscribeTo = async (planId: string): Promise<Subscription> =>
  (await provider()).subscribe(planId);
export const cancelSubscription = async (): Promise<Subscription> => (await provider()).cancel();

/** Titles the viewer already bought. No payment provider (or a stub) simply means none. */
export async function fetchPurchasedIds(): Promise<string[]> {
  try {
    const payment = await createProvider("payment");
    return payment ? (await payment.getPurchases()).map((p) => p.productId) : [];
  } catch (error) {
    if (!(error instanceof Error && error.name === "NotImplementedError")) {
      console.error("Could not load purchases", error);
    }
    return [];
  }
}
