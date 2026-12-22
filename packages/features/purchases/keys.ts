/** Query keys shared with the paywall in the subscriptions feature (same strings, so a purchase refreshes both). */
export const PURCHASE_KEYS = {
  products: ["payment", "products"],
  purchases: ["payment", "purchases"],
} as const;
