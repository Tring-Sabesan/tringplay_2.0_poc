import type { ReactNode } from "react";

type AuthCardProps = { title: string; subtitle: string; children: ReactNode; footer?: ReactNode };

/** Shared frame for the sign in / sign up forms. */
export function AuthCard({ title, subtitle, children, footer }: Readonly<AuthCardProps>) {
  return (
    <div className="w-full max-w-[420px] rounded-xl border border-border bg-card p-7 shadow-xl sm:p-8">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-1.5 mb-6 text-sm text-muted-foreground">{subtitle}</p>
      {children}
      {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
    </div>
  );
}
