import { z } from "zod";

const email = z.email("Enter a valid email address");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name"),
    email,
    password: z.string().min(8, "Use at least 8 characters"),
    confirmPassword: z.string(),
    /** A checkbox posts "on" when ticked and nothing when not. */
    terms: z.string().optional(),
  })
  // superRefine (not refine) so these show together with the field errors above.
  .superRefine((v, ctx) => {
    if (v.password !== v.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }
    if (v.terms !== "on") {
      ctx.addIssue({ code: "custom", path: ["terms"], message: "Accept the terms to continue" });
    }
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
