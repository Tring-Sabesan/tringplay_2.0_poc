"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { QueryBoundary } from "@tringplay/components/common";
import { ShoppingBag } from "lucide-react";

import type { ContentKind } from "@tringplay/constants";
import type { Price } from "@tringplay/types";

import { PURCHASE_KEYS } from "./keys";
import { buyProduct } from "./service";

const money = ({ amount, currency }: Price) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);

function Button({
  kind,
  slug,
  title,
  price,
}: Readonly<{
  kind: ContentKind;
  slug: string;
  title: string;
  price: Price;
}>) {
  const queryClient = useQueryClient();
  const buy = useMutation({
    mutationFn: () => buyProduct(`${kind}/${slug}`, { title, price }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PURCHASE_KEYS.purchases }),
    onError: (error) => console.error("Purchase failed", error),
  });
  return (
    <div>
      <button
        type="button"
        disabled={buy.isPending}
        onClick={() => buy.mutate()}
        className="tp-btn inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-foreground/15 bg-foreground/5 text-[13px] font-semibold hover:bg-foreground/10 disabled:opacity-50"
      >
        <ShoppingBag className="size-4" />
        Buy this title · {money(price)}
      </button>
      {buy.isError && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {buy.error.name === "NotImplementedError"
            ? "Purchases are not available yet."
            : "We could not complete the purchase. Please try again."}
        </p>
      )}
    </div>
  );
}

/**
 * "Buy this title" for the paywall (rendered through its `buySlot`). The product id is
 * `<kind>/<slug>`; the payment provider owns the price it actually charges and the entitlement.
 */
export function BuyTitle(
  props: Readonly<{ kind: ContentKind; slug: string; title: string; price: Price }>,
) {
  return (
    <QueryBoundary>
      <Button {...props} />
    </QueryBoundary>
  );
}
