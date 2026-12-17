"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEventHandler } from "react";
import { z } from "zod";

import type { AuthOutcome } from "./service";

type FieldErrors<T> = Partial<Record<keyof T, string>>;

/**
 * Shared submit flow for the auth forms: validate with a Zod schema, call the provider through
 * `submit`, then go home. Fields are uncontrolled, so what the user typed survives an error.
 */
export function useAuthForm<T extends z.ZodType>(
  schema: T,
  submit: (values: z.output<T>) => Promise<AuthOutcome>,
) {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<z.output<T>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const onSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    setFormError(null);
    const parsed = schema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      const flat = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
      setFieldErrors(
        Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, v?.[0]])) as FieldErrors<
          z.output<T>
        >,
      );
      // Focus the first invalid field (in form order) so keyboard and screen-reader users land on it.
      const form = event.currentTarget;
      const first = Array.from(form.elements).find(
        (el): el is HTMLInputElement => el instanceof HTMLInputElement && !!flat[el.name]?.length,
      );
      first?.focus();
      return;
    }
    setFieldErrors({});
    setPending(true);
    const outcome = await submit(parsed.data);
    setPending(false);
    if (outcome.ok) router.push("/home");
    else setFormError(outcome.message);
  };

  return { onSubmit, fieldErrors, formError, pending };
}
