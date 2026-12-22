import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Thrown by feature/provider stubs that are declared but not built yet. Never fake data instead. */
export class NotImplementedError extends Error {
  constructor(what: string) {
    super(`${what} is not implemented yet`);
    this.name = "NotImplementedError";
  }
}

/** Thrown by provider adapters when a vendor call fails or returns something unusable. Never swallowed. */
export class ProviderError extends Error {
  constructor(
    readonly provider: string,
    message: string,
    options?: { cause?: unknown; status?: number },
  ) {
    super(`${provider}: ${message}`, { cause: options?.cause });
    this.name = "ProviderError";
    this.status = options?.status;
  }

  readonly status?: number;
}
