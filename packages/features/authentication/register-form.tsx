"use client";

import Link from "next/link";

import type { AuthMethod } from "@tringplay/constants";

import { AuthCard } from "./auth-card";
import { FormError, OrDivider, SubmitButton } from "./form-parts";
import { GoogleButton } from "./google-button";
import { registerSchema } from "./schemas";
import { signUp } from "./service";
import { TextField } from "./text-field";
import { useAuthForm } from "./use-auth-form";

type RegisterFormProps = {
  methods: readonly AuthMethod[];
  loginHref?: string;
  /** Where the terms and privacy pages are, when this client has them. */
  legalHrefs?: { terms?: string; privacy?: string };
};

function LegalLink({ href, children }: Readonly<{ href?: string; children: string }>) {
  if (!href) return children;
  return (
    <Link href={href} className="text-foreground underline underline-offset-2">
      {children}
    </Link>
  );
}

/** Sign up form. Only reachable when the client enables the `password` method. */
export function RegisterForm({
  methods,
  loginHref = "/login",
  legalHrefs,
}: Readonly<RegisterFormProps>) {
  const { onSubmit, fieldErrors, formError, pending } = useAuthForm(registerSchema, (v) =>
    signUp({ name: v.name, email: v.email, password: v.password }),
  );
  return (
    <AuthCard
      title="Create your account"
      subtitle="Sign up to follow shows, save stories and pick up where you left off."
      footer={
        <>
          Already have an account?{" "}
          <Link href={loginHref} className="font-semibold text-foreground hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        <FormError message={formError} />
        <TextField label="Name" name="name" autoComplete="name" error={fieldErrors.name} />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={fieldErrors.email}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={fieldErrors.password}
        />
        <TextField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
        />
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-muted-foreground">
            <input
              type="checkbox"
              name="terms"
              aria-invalid={fieldErrors.terms ? true : undefined}
              aria-describedby={fieldErrors.terms ? "terms-error" : undefined}
              className="mt-0.5 size-4 accent-primary"
            />
            <span>
              I agree to the <LegalLink href={legalHrefs?.terms}>Terms of use</LegalLink> and{" "}
              <LegalLink href={legalHrefs?.privacy}>Privacy policy</LegalLink>.
            </span>
          </label>
          {fieldErrors.terms && (
            <p id="terms-error" className="mt-1.5 text-xs text-destructive">
              {fieldErrors.terms}
            </p>
          )}
        </div>
        <SubmitButton pending={pending}>
          {pending ? "Creating account…" : "Create account"}
        </SubmitButton>
      </form>
      {methods.includes("google") && (
        <>
          <OrDivider />
          <GoogleButton label="Sign up with Google" />
        </>
      )}
    </AuthCard>
  );
}
