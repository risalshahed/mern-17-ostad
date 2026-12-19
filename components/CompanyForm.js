"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import FormField from "@/components/FormField";
import { apiRequest, getFormErrors } from "@/lib/client";
import { createCompanySchema } from "@/validators/company";

// Creates a company, or updates it when "company" is given.
export default function CompanyForm({ company }) {
  const router = useRouter();
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    const formErrors = getFormErrors(createCompanySchema, values);
    setErrors(formErrors ?? {});
    setServerError("");
    if (formErrors) return;

    setIsSubmitting(true);
    try {
      if (company) {
        await apiRequest(`/api/companies/${company.id}`, "PATCH", values);
      } else {
        await apiRequest("/api/companies", "POST", values);
      }
      router.push("/employer");
      router.refresh();
    } catch (error) {
      setServerError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-4">
      <ErrorMessage message={serverError} />
      <FormField label="Company name" name="name" defaultValue={company?.name} error={errors.name} />
      <FormField
        label="Description"
        name="description"
        as="textarea"
        rows={4}
        defaultValue={company?.description}
        error={errors.description}
      />
      <FormField
        label="Location"
        name="location"
        defaultValue={company?.location}
        error={errors.location}
      />
      <FormField
        label="Website (optional)"
        name="website"
        type="url"
        placeholder="https://example.com"
        defaultValue={company?.website}
        error={errors.website}
      />
      <button type="submit" disabled={isSubmitting} className="btn btn-primary">
        {isSubmitting ? "Saving…" : company ? "Save changes" : "Create company"}
      </button>
    </form>
  );
}
