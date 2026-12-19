"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import FormField from "@/components/FormField";
import { apiRequest, getFormErrors } from "@/lib/client";
import { formatLabel } from "@/lib/format";
import {
  EXPERIENCE_LEVELS,
  JOB_TYPES,
  createJobSchema,
  updateJobSchema,
} from "@/validators/job";

// Form inputs only give text, but the API expects numbers and a list of skills.
function readValues(form) {
  const values = Object.fromEntries(new FormData(form));
  const toNumber = (text) => (text === "" ? undefined : Number(text));
  return {
    ...values,
    skills: values.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean),
    salaryMin: toNumber(values.salaryMin),
    salaryMax: toNumber(values.salaryMax),
  };
}

// Posts a new job, or updates it when "job" is given.
export default function JobForm({ job }) {
  const router = useRouter();
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    // Keep the form, because event.currentTarget is empty after an await.
    const form = event.currentTarget;
    const values = readValues(form);

    const formErrors = { ...getFormErrors(job ? updateJobSchema : createJobSchema, values) };
    // The update rules allow missing salaries, but this form must not skip them.
    if (values.salaryMin === undefined) formErrors.salaryMin = "Minimum salary is required";
    if (values.salaryMax === undefined) formErrors.salaryMax = "Maximum salary is required";

    setErrors(formErrors);
    setServerError("");
    if (Object.keys(formErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      if (job) {
        await apiRequest(`/api/jobs/${job.id}`, "PATCH", values);
      } else {
        await apiRequest("/api/jobs", "POST", values);
        // Next.js remembers form values, so clear them for the next new job.
        form.reset();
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
      <FormField label="Title" name="title" defaultValue={job?.title} error={errors.title} />
      <FormField
        label="Description"
        name="description"
        as="textarea"
        rows={6}
        defaultValue={job?.description}
        error={errors.description}
      />
      <FormField
        label="Skills"
        name="skills"
        hint="Separate skills with commas, like React, Node.js"
        defaultValue={job?.skills.join(", ")}
        error={errors.skills}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Location"
          name="location"
          defaultValue={job?.location}
          error={errors.location}
        />
        <FormField
          label="Deadline"
          name="deadline"
          type="date"
          defaultValue={job?.deadline.slice(0, 10)}
          error={errors.deadline}
        />
        <FormField
          label="Job type"
          name="jobType"
          as="select"
          defaultValue={job?.jobType}
          error={errors.jobType}
        >
          {JOB_TYPES.map((type) => (
            <option key={type} value={type}>
              {formatLabel(type)}
            </option>
          ))}
        </FormField>
        <FormField
          label="Experience"
          name="experienceLevel"
          as="select"
          defaultValue={job?.experienceLevel}
          error={errors.experienceLevel}
        >
          {EXPERIENCE_LEVELS.map((level) => (
            <option key={level} value={level}>
              {formatLabel(level)}
            </option>
          ))}
        </FormField>
        <FormField
          label="Minimum salary (৳)"
          name="salaryMin"
          type="number"
          min={0}
          defaultValue={job?.salaryMin}
          error={errors.salaryMin}
        />
        <FormField
          label="Maximum salary (৳)"
          name="salaryMax"
          type="number"
          min={0}
          defaultValue={job?.salaryMax}
          error={errors.salaryMax}
        />
      </div>
      <button type="submit" disabled={isSubmitting} className="btn btn-primary">
        {isSubmitting ? "Saving…" : job ? "Save changes" : "Post job"}
      </button>
    </form>
  );
}
