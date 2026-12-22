import { NotImplementedError } from "@tringplay/utilities";

import type { PaymentProvider, Product, Purchase } from "@tringplay/types";

/** Identifies this module in per-client bundle checks (scripts/analyze-bundle.ts). */
export const MODULE_ID = "tp-module:providers/payment/custom";

const PURCHASES_KEY = "tringplay:demo-purchases";

function readPurchases(): Purchase[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(PURCHASES_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (p): p is Purchase =>
        typeof p === "object" &&
        p !== null &&
        typeof (p as Purchase).id === "string" &&
        typeof (p as Purchase).productId === "string" &&
        typeof (p as Purchase).title === "string" &&
        typeof (p as Purchase).purchasedAt === "string" &&
        typeof (p as Purchase).price?.amount === "number" &&
        typeof (p as Purchase).price?.currency === "string",
    );
  } catch {
    return [];
  }
}

/**
 * DEVELOPMENT-ONLY demo payments. Purchases are saved in this browser's localStorage, so nobody is
 * charged. It has no catalog: it records whatever title and price the page passes as `hint`.
 * It refuses to run in production.
 */
export function createAdapter(): PaymentProvider {
  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    throw new NotImplementedError(
      "The demo payment adapter is disabled in production; a real adapter",
    );
  }
  return {
    async getProducts(): Promise<Product[]> {
      return [];
    },
    async getPurchases() {
      return readPurchases();
    },
    async purchase(productId, hint) {
      if (!hint) throw new Error("The demo payment adapter needs the title and price");
      const purchase: Purchase = {
        id: crypto.randomUUID(),
        productId,
        title: hint.title,
        price: hint.price,
        purchasedAt: new Date().toISOString(),
      };
      localStorage.setItem(PURCHASES_KEY, JSON.stringify([...readPurchases(), purchase]));
      return purchase;
    },
  };
}
