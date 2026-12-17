"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { ReactNode } from "react";

let browserClient: QueryClient | undefined;

/** One QueryClient per browser tab; server renders get a throwaway one so nothing is shared between requests. */
function getQueryClient(): QueryClient {
  const create = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
  if (typeof window === "undefined") return create();
  browserClient ??= create();
  return browserClient;
}

/** TanStack Query for client components that call a provider (subscriptions, purchases). */
export function QueryBoundary({ children }: Readonly<{ children: ReactNode }>) {
  return <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>;
}
