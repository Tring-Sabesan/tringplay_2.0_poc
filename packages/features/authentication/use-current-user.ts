"use client";

import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@tringplay/constants";

import { fetchCurrentUser } from "./service";

/** The signed-in user (or `null`). Errors are logged here and surfaced through `isError`. */
export function useCurrentUser() {
  return useQuery({
    queryKey: QUERY_KEYS.currentUser,
    queryFn: async () => {
      try {
        return await fetchCurrentUser();
      } catch (error) {
        console.error("Could not load the current user", error);
        throw error;
      }
    },
  });
}
