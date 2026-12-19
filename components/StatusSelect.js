"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import FormField from "@/components/FormField";
import { apiRequest } from "@/lib/client";
import { formatLabel } from "@/lib/format";
import { APPLICATION_STATUSES } from "@/validators/application";

// Saves as soon as the employer picks a new status.
export default function StatusSelect({ applicationId, initialStatus }) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleChange(event) {
    const previousStatus = status;
    const newStatus = event.target.value;
    setStatus(newStatus);
    setError("");
    setMessage("Saving…");
    setIsSaving(true);
    try {
      await apiRequest(`/api/applications/${applicationId}`, "PATCH", { status: newStatus });
      setMessage("Saved");
      router.refresh();
    } catch (saveError) {
      // Go back to the old value, so the screen matches what is really saved.
      setStatus(previousStatus);
      setMessage("");
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-1 sm:w-44">
      <FormField
        label="Status"
        as="select"
        value={status}
        onChange={handleChange}
        disabled={isSaving}
      >
        {APPLICATION_STATUSES.map((option) => (
          <option key={option} value={option}>
            {formatLabel(option)}
          </option>
        ))}
      </FormField>
      <p role="status" className="text-sm text-stone-500">
        {message}
      </p>
      <ErrorMessage message={error} />
    </div>
  );
}
