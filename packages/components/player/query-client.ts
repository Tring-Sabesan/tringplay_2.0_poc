import { QueryClient } from "@tanstack/react-query";

let client: QueryClient | undefined;

/** One QueryClient for the watch page (created in the browser on first use). */
export function getQueryClient(): QueryClient {
  client ??= new QueryClient({
    defaultOptions: {
      // Playback URLs are usually signed and short-lived: always ask the provider again.
      queries: { retry: false, staleTime: 0, gcTime: 0, refetchOnWindowFocus: false },
    },
  });
  return client;
}
