"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import FormField from "@/components/FormField";
import { formatLabel } from "@/lib/format";
import { EXPERIENCE_LEVELS, JOB_TYPES } from "@/validators/job";

// The filters live in the URL, so a search can be shared or bookmarked.
export default function JobFilters({ query }) {
  const router = useRouter();
  // isPending stays true until the new results are ready.
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event) {
    event.preventDefault();
    // Leave out empty fields to keep the URL short. The page number is also
    // dropped, because a new search starts from page 1.
    const filters = [...new FormData(event.currentTarget)].filter(([, value]) => value.trim());
    startTransition(() => {
      router.push(`/jobs?${new URLSearchParams(filters)}`);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="card grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <FormField
        label="Keyword"
        name="search"
        type="search"
        maxLength={100}
        placeholder="Title, skill, or company"
        defaultValue={query.search}
      />
      <FormField label="Location" name="location" maxLength={100} defaultValue={query.location} />
      <FormField label="Job type" name="jobType" as="select" defaultValue={query.jobType}>
        <option value="">Any</option>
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
        defaultValue={query.experienceLevel}
      >
        <option value="">Any</option>
        {EXPERIENCE_LEVELS.map((level) => (
          <option key={level} value={level}>
            {formatLabel(level)}
          </option>
        ))}
      </FormField>
      <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-4">
        <button type="submit" disabled={isPending} className="btn btn-primary">
          {isPending ? "Searching…" : "Search"}
        </button>
        <Link href="/jobs" className="link text-sm">
          Clear filters
        </Link>
      </div>
    </form>
  );
}
