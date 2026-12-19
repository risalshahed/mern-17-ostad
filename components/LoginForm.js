"use client";

import { useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import FormField from "@/components/FormField";
import { apiRequest, getFormErrors } from "@/lib/client";
import { getHomePath } from "@/lib/format";
import { loginSchema } from "@/validators/auth";

export default function LoginForm() {
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    const formErrors = getFormErrors(loginSchema, values);
    setErrors(formErrors ?? {});
    setServerError("");
    if (formErrors) return;

    setIsSubmitting(true);
    try {
      const user = await apiRequest("/api/auth/login", "POST", values);
      // A full reload makes the Navbar and every page use the new login.
      window.location.replace(getHomePath(user.role));
    } catch (error) {
      setServerError(error.message);
      setIsSubmitting(false);
    }
  }

  return (
    // method="post" keeps the password out of the URL if JavaScript is not ready yet.
    <form onSubmit={handleSubmit} method="post" noValidate className="space-y-4">
      <ErrorMessage message={serverError} />
      <FormField label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        error={errors.password}
      />
      <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
        {isSubmitting ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
