export const SUBSCRIPTION_KEYS = {
  plans: ["subscription", "plans"],
  current: ["subscription", "current"],
} as const;

/** Same strings as the purchases feature, so buying a title refreshes the paywall. */
export const PURCHASES_KEY = ["payment", "purchases"] as const;
