import { QUERY_KEYS } from "@tringplay/constants";
import { createProvider } from "@tringplay/core";

import type { AuthUser, LoginCredentials, RegisterRequest } from "@tringplay/types";

import { getQueryClient } from "./query-client";

export type AuthOutcome = { ok: true } | { ok: false; message: string };

/** Runs a provider call and turns any failure into a safe message. Provider details are logged, not shown. */
async function run(
  action: (
    provider: NonNullable<Awaited<ReturnType<typeof createProvider<"authentication">>>>,
  ) => Promise<unknown>,
  messages: { unavailable: string; failed: string },
): Promise<AuthOutcome> {
  try {
    const provider = await createProvider("authentication");
    if (!provider) {
      console.error("No authentication provider is selected in providers.json");
      return { ok: false, message: messages.unavailable };
    }
    await action(provider);
    // Anything that signs in or out changes who the current user is.
    await getQueryClient().invalidateQueries({ queryKey: QUERY_KEYS.currentUser });
    return { ok: true };
  } catch (error) {
    console.error("Authentication failed", error);
    return {
      ok: false,
      message:
        error instanceof Error && error.name === "NotImplementedError"
          ? messages.unavailable
          : messages.failed,
    };
  }
}

export function signIn(credentials: LoginCredentials): Promise<AuthOutcome> {
  return run((p) => p.login(credentials), {
    unavailable: "Sign-in is not available right now. Please try again later.",
    failed: "We could not sign you in. Check your details and try again.",
  });
}

export function signUp(request: RegisterRequest): Promise<AuthOutcome> {
  return run((p) => p.register(request), {
    unavailable: "Sign-up is not available right now. Please try again later.",
    failed: "We could not create your account. Please try again.",
  });
}

export function signInWithGoogle(): Promise<AuthOutcome> {
  return run((p) => p.signInWithSocial("google"), {
    unavailable: "Google sign-in is not available right now. Please try again later.",
    failed: "We could not sign you in with Google. Please try again.",
  });
}

/** The signed-in user, or `null` when signed out. Throws when the provider is missing or fails. */
export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const provider = await createProvider("authentication");
  if (!provider) throw new Error("No authentication provider is selected in providers.json");
  return provider.getCurrentUser();
}

export function signOut(): Promise<AuthOutcome> {
  return run((p) => p.logout(), {
    unavailable: "Sign-out is not available right now. Please try again later.",
    failed: "We could not sign you out. Please try again.",
  });
}
