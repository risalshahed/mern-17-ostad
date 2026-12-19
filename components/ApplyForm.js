"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import FormField from "@/components/FormField";
import { apiRequest, getFormErrors } from "@/lib/client";
import { applySchema } from "@/validators/application";

export default function ApplyForm({ jobId }) {
  const router = useRouter();
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    const formErrors = getFormErrors(applySchema, values);
    setErrors(formErrors ?? {});
    setServerError("");
    if (formErrors) return;

    setIsSubmitting(true);
    try {
      await apiRequest(`/api/jobs/${jobId}/applications`, "POST", values);
      // The page now shows the application status instead of this form.
      router.refresh();
    } catch (error) {
      setServerError(error.message);
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <ErrorMessage message={serverError} />
      <FormField
        label="Cover letter"
        name="coverLetter"
        as="textarea"
        rows={6}
        hint="20 to 2000 characters"
        error={errors.coverLetter}
      />
      <button type="submit" disabled={isSubmitting} className="btn btn-primary">
        {isSubmitting ? "Sending…" : "Apply"}
      </button>
    </form>
  );
}
