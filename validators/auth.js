import { z } from "zod";
import { choiceField, textField } from "./common";

// Lowercase, so Demo@x.com and demo@x.com count as the same account.
const email = z
  .string({ error: "Email is required" })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Enter a valid email address" }));

export const registerSchema = z.object({
  name: textField("Name", 2, 50),
  email,
  password: z
    .string({ error: "Password is required" })
    .min(8, { error: "Password must be at least 8 characters" })
    // bcrypt ignores everything after 72 bytes, so longer passwords are unsafe.
    .refine((value) => new TextEncoder().encode(value).length <= 72, {
      error: "Password is too long",
    }),
  // "admin" is not allowed here, so nobody can make themselves an admin.
  role: choiceField("Role", ["job_seeker", "employer"]),
});

export const loginSchema = z.object({
  email,
  password: z
    .string({ error: "Password is required" })
    .min(1, { error: "Password is required" }),
});
