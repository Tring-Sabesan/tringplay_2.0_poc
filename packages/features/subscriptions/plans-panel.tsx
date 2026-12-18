"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QueryBoundary } from "@tringplay/components/common";
import { cn } from "@tringplay/utilities";
import { Check } from "lucide-react";

import type { Plan } from "@tringplay/types";

import { SUBSCRIPTION_KEYS as KEYS } from "./keys";
import { cancelSubscription, fetchPlans, fetchSubscription, subscribeTo } from "./service";

function price(plan: Plan): string {
  const amount = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: plan.price.currency,
  }).format(plan.price.amount);
  return `${amount} / ${plan.interval}`;
}

const isUnavailable = (error: unknown) =>
  error instanceof Error && error.name === "NotImplementedError";

function Panel() {
  const queryClient = useQueryClient();
  const plans = useQuery({ queryKey: KEYS.plans, queryFn: fetchPlans });
  const current = useQuery({ queryKey: KEYS.current, queryFn: fetchSubscription });
  const change = useMutation({
    mutationFn: (planId: string | null) => (planId ? subscribeTo(planId) : cancelSubscription()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.current }),
    onError: (error) => console.error("Subscription change failed", error),
  });

  if (plans.isPending) {
    return (
      <div
        role="status"
        aria-label="Loading plans"
        className="h-48 animate-pulse rounded-xl bg-secondary"
      />
    );
  }
  if (plans.isError) {
    console.error("Could not load plans", plans.error);
    return (
      <p
        role="alert"
        className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground"
      >
        {isUnavailable(plans.error)
          ? "Subscriptions are not available yet. A billing provider has not been connected."
          : "We could not load the plans. Please try again later."}
      </p>
    );
  }
  if (plans.data.length === 0) {
    return <p className="text-sm text-muted-foreground">There are no plans to show right now.</p>;
  }

  const sub = current.data;
  const active = sub && sub.status !== "canceled" ? sub : null;
  return (
    <>
      {sub && (
        <p className="mb-5 rounded-lg bg-primary/10 px-4 py-3 text-[13px]">
          {sub.status === "canceled" ? "Your subscription has been canceled" : "You are subscribed"}
          {sub.renewsAt &&
            (sub.status === "canceled"
              ? `; access ends ${new Date(sub.renewsAt).toLocaleDateString()}.`
              : `; renews ${new Date(sub.renewsAt).toLocaleDateString()}.`)}
        </p>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        {plans.data.map((plan) => {
          const isCurrent = active?.planId === plan.id;
          return (
            <li
              key={plan.id}
              className={cn(
                "flex flex-col rounded-xl border bg-card p-5",
                isCurrent ? "border-primary" : "border-border",
              )}
            >
              <h2 className="text-base font-extrabold">{plan.name}</h2>
              <p className="mt-1 text-2xl font-extrabold">{price(plan)}</p>
              {plan.description && (
                <p className="mt-2 flex-1 text-[13px] text-muted-foreground">{plan.description}</p>
              )}
              <button
                type="button"
                disabled={change.isPending}
                onClick={() => change.mutate(isCurrent ? null : plan.id)}
                className={cn(
                  "tp-btn mt-4 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md text-[13px] font-semibold disabled:opacity-50",
                  isCurrent
                    ? "border border-foreground/15 hover:bg-foreground/10"
                    : "bg-primary text-primary-foreground hover:opacity-90",
                )}
              >
                {isCurrent ? (
                  <>
                    <Check className="size-4" /> Current plan · Cancel
                  </>
                ) : (
                  "Subscribe"
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {change.isError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          We could not update your subscription. Please try again.
        </p>
      )}
    </>
  );
}

/** Plans and the viewer's subscription, from the client's subscription provider. What a plan unlocks is enforced by the provider, not here. */
export function PlansPanel() {
  return (
    <QueryBoundary>
      <Panel />
    </QueryBoundary>
  );
}
