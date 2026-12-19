import { io } from "next/cache";
import { Suspense } from "react";
import EmptyState from "@/components/EmptyState";
import JobCard from "@/components/JobCard";
import JobFilters from "@/components/JobFilters";
import Loading from "@/components/Loading";
import Pagination from "@/components/Pagination";
import { listPublicJobs } from "@/lib/jobs";
import { cleanQuery } from "@/lib/response";
import { jobListQuerySchema } from "@/validators/job";

export const metadata = { title: "Jobs" };

export default function JobsPage({ searchParams }) {
  return (
    <>
      <h1 className="page-title mb-5">Jobs</h1>
      <Suspense fallback={<Loading label="Loading jobs…" />}>
        <JobList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function JobList({ searchParams }) {
  const query = cleanQuery(await searchParams);
  // Next.js may prepare this page before it is opened. This makes it wait for
  // the real visit, so the list always has the latest jobs.
  await io();
  const result = jobListQuerySchema.safeParse(query);

  // Someone can type anything in the URL, so explain instead of crashing.
  if (!result.success) {
    return (
      <EmptyState
        title="This search link is not valid"
        text={result.error.issues[0].message}
        href="/jobs"
        linkLabel="Show all jobs"
      />
    );
  }

  const { page: requestedPage, limit, ...filters } = result.data;
  const { jobs, total, page, totalPages } = listPublicJobs({
    ...filters,
    page: requestedPage,
    limit,
  });
  // Drops filters that are not set, so page links stay short.
  const activeFilters = cleanQuery(filters);

  return (
    <>
      {/* The key resets the inputs when the URL changes, like on "Clear filters". */}
      <JobFilters key={JSON.stringify(activeFilters)} query={activeFilters} />

      {jobs.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No jobs found"
            text="Try a different keyword or fewer filters."
            href="/jobs"
            linkLabel="Show all jobs"
          />
        </div>
      ) : (
        <>
          <p className="mt-6 mb-3 text-sm text-stone-600">
            {total} {total === 1 ? "job" : "jobs"}, newest first
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
          <Pagination
            path="/jobs"
            query={{ ...activeFilters, limit }}
            page={page}
            totalPages={totalPages}
          />
        </>
      )}
    </>
  );
}
