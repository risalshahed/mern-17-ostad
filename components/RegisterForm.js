"use client";

import { useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import FormField from "@/components/FormField";
import { apiRequest, getFormErrors } from "@/lib/client";
import { getHomePath } from "@/lib/format";
import { registerSchema } from "@/validators/auth";

export default function RegisterForm() {
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    const formErrors = getFormErrors(registerSchema, values);
    setErrors(formErrors ?? {});
    setServerError("");
    if (formErrors) return;

    setIsSubmitting(true);
    try {
      // The API also logs the new user in.
      const user = await apiRequest("/api/auth/register", "POST", values);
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
      <FormField label="Name" name="name" autoComplete="name" error={errors.name} />
      <FormField label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters"
        error={errors.password}
      />
      <FormField label="I want to" name="role" as="select" error={errors.role}>
        <option value="job_seeker">Find a job</option>
        <option value="employer">Hire people</option>
      </FormField>
      <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
        {isSubmitting ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
