import type { ReactNode } from "react";

export function FormError({ message }: Readonly<{ message: string | null }>) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
    >
      {message}
    </p>
  );
}

export function SubmitButton({
  pending,
  children,
}: Readonly<{ pending: boolean; children: ReactNode }>) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="tp-btn h-11 w-full cursor-pointer rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground" role="separator">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
