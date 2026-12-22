"use client";

import Link from "next/link";

import type { AuthMethod } from "@tringplay/constants";

import { AuthCard } from "./auth-card";
import { FormError, OrDivider, SubmitButton } from "./form-parts";
import { GoogleButton } from "./google-button";
import { loginSchema } from "./schemas";
import { signIn } from "./service";
import { TextField } from "./text-field";
import { useAuthForm } from "./use-auth-form";

function PasswordLoginForm() {
  const { onSubmit, fieldErrors, formError, pending } = useAuthForm(loginSchema, signIn);
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <FormError message={formError} />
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
        autoComplete="current-password"
        error={fieldErrors.password}
      />
      <SubmitButton pending={pending}>{pending ? "Signing in…" : "Sign in"}</SubmitButton>
    </form>
  );
}

type LoginFormProps = { methods: readonly AuthMethod[]; registerHref?: string };

/** Sign in with whichever methods the client enables (client.json `auth.methods`). */
export function LoginForm({ methods, registerHref = "/register" }: Readonly<LoginFormProps>) {
  const password = methods.includes("password");
  const google = methods.includes("google");
  return (
    <AuthCard
      title={password ? "Sign in" : "Sign in or sign up"}
      subtitle={
        password
          ? "Welcome back. Sign in to continue watching."
          : "Continue with Google to get started. New here? We'll create your account."
      }
      footer={
        password ? (
          <>
            New here?{" "}
            <Link href={registerHref} className="font-semibold text-foreground hover:underline">
              Create an account
            </Link>
          </>
        ) : null
      }
    >
      {password && <PasswordLoginForm />}
      {password && google && <OrDivider />}
      {google && <GoogleButton label="Continue with Google" />}
    </AuthCard>
  );
}
