"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QueryBoundary } from "@tringplay/components/common";

import type { Price } from "@tringplay/types";

import { PURCHASE_KEYS as KEYS } from "./keys";
import { buyProduct, fetchProducts, fetchPurchases } from "./service";

const money = ({ amount, currency }: Price) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);

const isUnavailable = (error: unknown) =>
  error instanceof Error && error.name === "NotImplementedError";

function Panel() {
  const queryClient = useQueryClient();
  const products = useQuery({ queryKey: KEYS.products, queryFn: fetchProducts });
  const purchases = useQuery({ queryKey: KEYS.purchases, queryFn: fetchPurchases });
  const buy = useMutation({
    mutationFn: (productId: string) => buyProduct(productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.purchases }),
    onError: (error) => console.error("Purchase failed", error),
  });

  if (products.isPending) {
    return (
      <div
        role="status"
        aria-label="Loading purchases"
        className="h-48 animate-pulse rounded-xl bg-secondary"
      />
    );
  }
  if (products.isError) {
    console.error("Could not load products", products.error);
    return (
      <p
        role="alert"
        className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground"
      >
        {isUnavailable(products.error)
          ? "Purchases are not available yet. A payment provider has not been connected."
          : "We could not load purchases. Please try again later."}
      </p>
    );
  }

  return (
    <div className="grid gap-8">
      <section aria-label="Available to buy">
        <h2 className="mb-3 text-[19px] font-extrabold tracking-tight">Available to buy</h2>
        {products.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing is available to buy right now.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {products.data.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-4 rounded-xl border border-border bg-card p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-semibold">{p.title}</p>
                  {p.description && (
                    <p className="line-clamp-2 text-xs text-muted-foreground">{p.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={buy.isPending}
                  onClick={() => buy.mutate(p.id)}
                  className="tp-btn h-9 shrink-0 cursor-pointer rounded-md bg-primary px-4 text-[13px] font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  Buy {money(p.price)}
                </button>
              </li>
            ))}
          </ul>
        )}
        {buy.isError && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            We could not complete the purchase. Please try again.
          </p>
        )}
      </section>

      <section aria-label="Your purchases">
        <h2 className="mb-3 text-[19px] font-extrabold tracking-tight">Your purchases</h2>
        {purchases.isPending ? (
          <div className="h-16 animate-pulse rounded-lg bg-secondary" />
        ) : purchases.isError ? (
          <p role="alert" className="text-sm text-muted-foreground">
            We could not load your purchases.
          </p>
        ) : purchases.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">You have not bought anything yet.</p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {purchases.data.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                <span className="min-w-0 truncate font-semibold">{p.title}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(p.purchasedAt).toLocaleDateString()} · {money(p.price)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** One-off purchases from the client's payment provider: what can be bought and what the viewer already bought. */
export function PurchasesPanel() {
  return (
    <QueryBoundary>
      <Panel />
    </QueryBoundary>
  );
}
