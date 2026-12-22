import { NotImplementedError } from "@tringplay/utilities";

import type {
  AuthProvider,
  AuthResult,
  AuthUser,
  Plan,
  Subscription,
  SubscriptionProvider,
} from "@tringplay/types";

/** Identifies this module in per-client bundle checks (scripts/analyze-bundle.ts). */
export const MODULE_ID = "tp-module:providers/authentication/custom";

/**
 * DEVELOPMENT-ONLY demo adapter. Accounts live in this browser's localStorage and are NOT secure
 * (there is no server). It refuses to run in production so it can never become a real login.
 *
 * Sample account: demo@example.com / demo1234. Sign up creates more local accounts, and
 * "Continue with Google" signs in a sample Google user.
 */
const USERS_KEY = "tringplay:demo-auth:users";
const SESSION_KEY = "tringplay:demo-auth:session";

type StoredUser = AuthUser & { passwordHash: string | null };

const SAMPLE_USER_PASSWORD = "demo1234";

async function hash(email: string, password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${email.toLowerCase()}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function readUsers(): StoredUser[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function seededUsers(): Promise<StoredUser[]> {
  const users = readUsers();
  if (users.length > 0) return users;
  const sample: StoredUser = {
    id: "demo-1",
    email: "demo@example.com",
    name: "Demo Viewer",
    passwordHash: await hash("demo@example.com", SAMPLE_USER_PASSWORD),
  };
  writeUsers([sample]);
  return [sample];
}

const publicUser = ({ id, email, name }: StoredUser): AuthUser => ({ id, email, name });

async function startSession(user: StoredUser): Promise<AuthResult> {
  localStorage.setItem(SESSION_KEY, user.id);
  return { user: publicUser(user) };
}

export function createAdapter(): AuthProvider {
  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    throw new NotImplementedError(
      "The demo authentication adapter is disabled in production; a real adapter",
    );
  }
  return {
    async login({ email, password }) {
      const user = (await seededUsers()).find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user || user.passwordHash !== (await hash(email, password))) {
        throw new Error("Invalid email or password");
      }
      return startSession(user);
    },

    async register({ name, email, password }) {
      const users = await seededUsers();
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error("An account with this email already exists");
      }
      const user: StoredUser = {
        id: `demo-${Date.now()}`,
        email,
        name,
        passwordHash: await hash(email, password),
      };
      writeUsers([...users, user]);
      return startSession(user);
    },

    async signInWithSocial(network) {
      const users = await seededUsers();
      const email = `demo.${network}@example.com`;
      let user = users.find((u) => u.email === email);
      if (!user) {
        user = { id: `demo-${network}`, email, name: "Demo Reader", passwordHash: null };
        writeUsers([...users, user]);
      }
      return startSession(user);
    },

    async logout() {
      localStorage.removeItem(SESSION_KEY);
    },

    async getCurrentUser() {
      const id = localStorage.getItem(SESSION_KEY);
      if (!id) return null;
      const user = (await seededUsers()).find((u) => u.id === id);
      return user ? publicUser(user) : null;
    },
  };
}

const SUBSCRIPTION_KEY = "tringplay:demo-subscription";

const DEMO_PLANS: Plan[] = [
  {
    id: "monthly",
    name: "Monthly",
    description: "Everything in the catalog. Cancel any time.",
    price: { amount: 5.99, currency: "USD" },
    interval: "month",
  },
  {
    id: "annual",
    name: "Annual",
    description: "Everything in the catalog, two months free.",
    price: { amount: 49.99, currency: "USD" },
    interval: "year",
  },
];

function readSubscription(): Subscription | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(SUBSCRIPTION_KEY) ?? "null");
    if (typeof raw !== "object" || raw === null) return null;
    const v = raw as Partial<Subscription>;
    const planOk = DEMO_PLANS.some((p) => p.id === v.planId);
    const statusOk = v.status === "active" || v.status === "canceled" || v.status === "past_due";
    return planOk && statusOk
      ? {
          planId: v.planId as string,
          status: v.status as Subscription["status"],
          renewsAt: v.renewsAt,
        }
      : null;
  } catch {
    return null;
  }
}

function writeSubscription(sub: Subscription): Subscription {
  localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(sub));
  return sub;
}

/**
 * DEVELOPMENT-ONLY demo subscriptions. The "subscription" lives in this browser's localStorage, so
 * nobody is charged and nothing is enforced. It refuses to run in production.
 */
export function createSubscriptionAdapter(): SubscriptionProvider {
  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    throw new NotImplementedError(
      "The demo subscription adapter is disabled in production; a real adapter",
    );
  }
  return {
    async getPlans() {
      return DEMO_PLANS;
    },
    async getSubscription() {
      return readSubscription();
    },
    async subscribe(planId) {
      const plan = DEMO_PLANS.find((p) => p.id === planId);
      if (!plan) throw new Error("Unknown plan");
      const renews = new Date();
      if (plan.interval === "year") renews.setFullYear(renews.getFullYear() + 1);
      else renews.setMonth(renews.getMonth() + 1);
      return writeSubscription({ planId, status: "active", renewsAt: renews.toISOString() });
    },
    async cancel() {
      const current = readSubscription();
      if (!current) throw new Error("No subscription to cancel");
      return writeSubscription({ ...current, status: "canceled" });
    },
  };
}
