"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QueryBoundary } from "@tringplay/components/common";
import { Lock } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

import type { ContentKind } from "@tringplay/constants";
import type { Plan } from "@tringplay/types";

import { PURCHASES_KEY, SUBSCRIPTION_KEYS as KEYS } from "./keys";
import { fetchPlans, fetchPurchasedIds, fetchSubscription, subscribeTo } from "./service";

type GateProps = {
  kind: ContentKind;
  slug: string;
  title: string;
  locked?: boolean;
  /** "Buy this title" control (from the purchases feature), shown above the plans. */
  buySlot?: React.ReactNode;
};

const planPrice = (p: Plan) =>
  `${new Intl.NumberFormat(undefined, { style: "currency", currency: p.price.currency }).format(p.price.amount)} / ${p.interval}`;

function Gate({ kind, slug, title, buySlot }: Readonly<GateProps>) {
  const queryClient = useQueryClient();
  const current = useQuery({ queryKey: KEYS.current, queryFn: fetchSubscription });
  const purchased = useQuery({ queryKey: PURCHASES_KEY, queryFn: fetchPurchasedIds });
  const plans = useQuery({ queryKey: KEYS.plans, queryFn: fetchPlans });
  const subscribe = useMutation({
    mutationFn: subscribeTo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.current }),
    onError: (error) => console.error("Subscribe failed", error),
  });

  const checking = current.isPending || purchased.isPending;
  const entitled =
    current.data?.status === "active" ||
    false ||
    (purchased.data?.includes(`${kind}/${slug}`) ?? false);
  const covered = !checking && entitled;

  // While the paywall is up, nothing may play behind it.
  useEffect(() => {
    if (covered) return;
    const pause = (target: EventTarget | null) => {
      if (target instanceof HTMLMediaElement) target.pause();
    };
    const onPlay = (e: Event) => pause(e.target);
    document.addEventListener("play", onPlay, true);
    for (const media of document.querySelectorAll("video, audio")) pause(media);
    return () => document.removeEventListener("play", onPlay, true);
  }, [covered]);

  if (covered) return null;
  const unavailable =
    plans.isError && plans.error instanceof Error && plans.error.name === "NotImplementedError";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Unlock ${title}`}
      className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-background p-6"
    >
      <div className="grid w-full max-w-md gap-5">
        <div className="grid justify-items-center gap-3 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-secondary">
            <Lock className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold">Unlock {title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              This title is not included for free. Buy it, or subscribe to watch everything.
            </p>
          </div>
        </div>

        {checking ? (
          <div
            role="status"
            aria-label="Checking access"
            className="h-28 animate-pulse rounded-xl bg-secondary"
          />
        ) : (
          <>
            {buySlot}
            <section aria-label="Plans" className="grid gap-2.5">
              <h2 className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                Or subscribe
              </h2>
              {plans.isPending ? (
                <div className="h-20 animate-pulse rounded-xl bg-secondary" />
              ) : plans.isError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground"
                >
                  {unavailable
                    ? "Plans are not available yet."
                    : "We could not load the plans. Please try again later."}
                </p>
              ) : (
                plans.data.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold">{plan.name}</p>
                      <p className="text-[13px] text-muted-foreground">{planPrice(plan)}</p>
                    </div>
                    <button
                      type="button"
                      disabled={subscribe.isPending}
                      onClick={() => subscribe.mutate(plan.id)}
                      className="tp-btn h-9 cursor-pointer rounded-md bg-primary px-4 text-[13px] font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
                    >
                      Subscribe
                    </button>
                  </div>
                ))
              )}
              {subscribe.isError && (
                <p role="alert" className="text-xs text-destructive">
                  We could not start the subscription. Please try again.
                </p>
              )}
            </section>
          </>
        )}

        <div className="flex justify-center gap-5 text-[13px] text-muted-foreground">
          <Link href="/purchases#plans" className="hover:text-foreground">
            All plans
          </Link>
          <Link href="/home" className="hover:text-foreground">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * On the watch page: when the title is locked and the viewer has neither a subscription nor bought
 * it, covers the player with the purchase / plans prompt. This is UX only. The browser can be
 * edited, so a real client must have its media provider refuse playback without entitlement.
 */
export function AccessGate(props: Readonly<GateProps>) {
  if (!props.locked) return null;
  return (
    <QueryBoundary>
      <Gate {...props} />
    </QueryBoundary>
  );
}
