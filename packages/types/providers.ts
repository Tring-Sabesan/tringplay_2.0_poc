/** Provider contracts. UI and features depend on these, never on an SDK or a provider's response shape. */

import type { AppConfig, MediaItem, MediaPlaylist } from "./index";

export type AuthUser = { id: string; email: string; name?: string };

export type LoginCredentials = { email: string; password: string };
export type RegisterRequest = { name: string; email: string; password: string };
/** Third-party sign-in networks. The adapter runs the provider's OAuth flow. */
export type SocialNetwork = "google";
export type AuthResult = { user: AuthUser };

export interface AuthProvider {
  login(credentials: LoginCredentials): Promise<AuthResult>;
  register(request: RegisterRequest): Promise<AuthResult>;
  /** Sign in (or sign up on first use) through a social network. */
  signInWithSocial(network: SocialNetwork): Promise<AuthResult>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<AuthUser | null>;
}

export type PlaybackRequest = { kind: "video" | "live" | "podcast"; id: string };

/**
 * What the player needs to start playback. The provider decides who may watch: a real adapter
 * returns a signed, short-lived URL (or throws) from its own entitlement check. The frontend never
 * grants access itself.
 */
export type PlaybackSource = {
  url: string;
  /** `audio` plays in an audio element (podcasts). */
  type: "video" | "audio";
  mimeType?: string;
  live?: boolean;
};

export interface MediaProvider {
  getPlayback(request: PlaybackRequest): Promise<PlaybackSource>;
  /** A catalog list by the provider's own id (the `contentId` of a playlist section). Throws `ProviderError`. */
  getPlaylist(id: string): Promise<MediaPlaylist>;
  /** One title by the provider's own id (a details page). Throws `ProviderError`. */
  getMedia(id: string): Promise<MediaItem>;
  /** The home page's lists, with the provider's custom parameters (e.g. which look to draw). Throws `ProviderError`. */
  getAppConfig(): Promise<AppConfig>;
}

export type Price = { amount: number; currency: string };

export type Plan = {
  id: string;
  name: string;
  description?: string;
  price: Price;
  interval: "month" | "year";
};

export type Subscription = {
  planId: string;
  status: "active" | "canceled" | "past_due";
  /** ISO date of the next renewal, or of the end of access once canceled. */
  renewsAt?: string;
};

/**
 * Plans and the viewer's subscription. The provider owns billing and entitlement: what a plan
 * unlocks is enforced by signed playback URLs / DRM, never by this contract or the UI.
 */
export interface SubscriptionProvider {
  getPlans(): Promise<Plan[]>;
  getSubscription(): Promise<Subscription | null>;
  subscribe(planId: string): Promise<Subscription>;
  cancel(): Promise<Subscription>;
}

export type Product = { id: string; title: string; description?: string; price: Price };

export type Purchase = {
  id: string;
  productId: string;
  title: string;
  price: Price;
  /** ISO date. */
  purchasedAt: string;
};

/** One-off purchases (rent / buy). The adapter runs the provider's checkout. */
export interface PaymentProvider {
  getProducts(): Promise<Product[]>;
  getPurchases(): Promise<Purchase[]>;
  /**
   * `hint` is what the frontend knows about the title (its name and displayed price) for adapters
   * with no catalog of their own, such as the dev demo. A real adapter charges the provider's price
   * for `productId` and ignores it.
   */
  purchase(productId: string, hint?: { title: string; price: Price }): Promise<Purchase>;
}

/** Provider category -> contract its adapter's `createAdapter()` returns. Add categories as they are built. */
export type ProviderContracts = {
  authentication: AuthProvider;
  media: MediaProvider;
  subscription: SubscriptionProvider;
  payment: PaymentProvider;
};
