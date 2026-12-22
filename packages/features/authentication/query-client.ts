import { QueryClient } from "@tanstack/react-query";

let browserClient: QueryClient | undefined;

/**
 * One QueryClient per browser tab, shared by every auth component (header account, profile) and by
 * the sign-in services, so a sign-in updates the header. Server renders get a throwaway client so
 * nothing is shared between requests.
 */
export function getQueryClient(): QueryClient {
  const create = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
  if (typeof window === "undefined") return create();
  browserClient ??= create();
  return browserClient;
}
