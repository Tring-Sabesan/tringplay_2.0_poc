import { createProvider } from "@tringplay/core";
import { NotImplementedError } from "@tringplay/utilities";

import type { PaymentProvider, Price, Product, Purchase } from "@tringplay/types";

async function provider(): Promise<PaymentProvider> {
  const p = await createProvider("payment");
  if (!p) throw new NotImplementedError("No payment provider is selected in providers.json");
  return p;
}

export const fetchProducts = async (): Promise<Product[]> => (await provider()).getProducts();
export const fetchPurchases = async (): Promise<Purchase[]> => (await provider()).getPurchases();
export const buyProduct = async (
  productId: string,
  hint?: { title: string; price: Price },
): Promise<Purchase> => (await provider()).purchase(productId, hint);
