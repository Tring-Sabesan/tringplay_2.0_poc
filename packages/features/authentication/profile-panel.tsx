"use client";

import { QueryClientProvider, useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { getQueryClient } from "./query-client";
import { signOut } from "./service";
import { useCurrentUser } from "./use-current-user";
import { initialsOf } from "./user-initials";

function Frame({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="rounded-xl border border-border bg-card p-6 sm:p-8">{children}</div>;
}

const buttonClass =
  "tp-btn inline-flex h-10 cursor-pointer items-center rounded-lg px-5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60";

function ProfileContent({ loginHref }: Readonly<{ loginHref: string }>) {
  const router = useRouter();

  const user = useCurrentUser();

  const signOutMutation = useMutation({
    mutationFn: async () => {
      const outcome = await signOut();
      if (!outcome.ok) throw new Error(outcome.message);
    },
    onSuccess: () => router.push("/home"),
  });

  if (user.isPending) {
    return (
      <Frame>
        <div
          role="status"
          aria-label="Loading your profile"
          className="flex animate-pulse items-center gap-5"
        >
          <div className="size-16 rounded-full bg-secondary" />
          <div className="grid gap-2.5">
            <div className="h-4 w-40 rounded bg-secondary" />
            <div className="h-3 w-56 rounded bg-secondary" />
          </div>
        </div>
      </Frame>
    );
  }

  if (user.isError) {
    return (
      <Frame>
        <p role="alert" className="text-sm text-destructive">
          Your profile is not available right now. Please try again later.
        </p>
        <button
          type="button"
          onClick={() => void user.refetch()}
          className={`${buttonClass} mt-5 border border-border hover:bg-secondary`}
        >
          Try again
        </button>
      </Frame>
    );
  }

  if (!user.data) {
    return (
      <Frame>
        <h2 className="text-lg font-bold">You are not signed in</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">Sign in to see your profile.</p>
        <Link
          href={loginHref}
          className={`${buttonClass} mt-5 bg-primary text-primary-foreground hover:opacity-90`}
        >
          Sign in
        </Link>
      </Frame>
    );
  }

  const profile = user.data;
  return (
    <Frame>
      <div className="flex items-center gap-5">
        <span
          aria-hidden="true"
          className="grid size-16 shrink-0 place-items-center rounded-full bg-primary text-xl font-extrabold text-primary-foreground"
        >
          {initialsOf(profile)}
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-xl font-bold">{profile.name ?? profile.email}</h2>
          {profile.name && (
            <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
          )}
        </div>
      </div>
      <dl className="mt-6 grid gap-4 border-t border-border pt-6 text-sm sm:grid-cols-2">
        {profile.name && (
          <div>
            <dt className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
              Name
            </dt>
            <dd className="mt-1">{profile.name}</dd>
          </div>
        )}
        <div>
          <dt className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
            Email
          </dt>
          <dd className="mt-1 break-all">{profile.email}</dd>
        </div>
      </dl>
      {signOutMutation.isError && (
        <p role="alert" className="mt-5 text-sm text-destructive">
          {signOutMutation.error.message}
        </p>
      )}
      <button
        type="button"
        onClick={() => signOutMutation.mutate()}
        disabled={signOutMutation.isPending}
        className={`${buttonClass} mt-6 border border-border hover:bg-secondary`}
      >
        {signOutMutation.isPending ? "Signing out…" : "Sign out"}
      </button>
    </Frame>
  );
}

/**
 * The signed-in user's profile. The user comes from the auth provider; nothing is stored here.
 * Uses the auth feature's shared QueryClient, so TanStack Query only ships with clients that enable authentication.
 */
export function ProfilePanel({ loginHref = "/login" }: Readonly<{ loginHref?: string }>) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <ProfileContent loginHref={loginHref} />
    </QueryClientProvider>
  );
}
