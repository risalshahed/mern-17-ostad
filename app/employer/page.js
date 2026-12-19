import Link from "next/link";
import { Suspense } from "react";
import EmptyState from "@/components/EmptyState";
import JobActions from "@/components/JobActions";
import Loading from "@/components/Loading";
import Pagination from "@/components/Pagination";
import StatusBadge from "@/components/StatusBadge";
import { requirePageUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getCompanyByOwner, listEmployerJobs } from "@/lib/jobs";
import { readPagination } from "@/lib/response";

export const metadata = { title: "My Jobs" };

export default function EmployerPage({ searchParams }) {
  return (
    <>
      <h1 className="page-title mb-5">My Jobs</h1>
      <Suspense fallback={<Loading label="Loading your jobs…" />}>
        <JobDashboard searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function JobDashboard({ searchParams }) {
  const user = await requirePageUser(["employer"]);
  const company = getCompanyByOwner(user.id);

  // Every job belongs to a company, so that has to come first.
  if (!company) {
    return (
      <EmptyState
        title="Create your company first"
        text="Job seekers will see it on every job you post."
        href="/employer/company"
        linkLabel="Create company"
      />
    );
  }

  const { jobs, total, page, totalPages } = listEmployerJobs(
    user,
    readPagination(await searchParams)
  );

  if (total === 0) {
    return (
      <EmptyState
        title="You have not posted any jobs yet"
        text={`Post the first job for ${company.name}.`}
        href="/employer/jobs/new"
        linkLabel="Post a job"
      />
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-600">
          {total} {total === 1 ? "job" : "jobs"} at {company.name}
        </p>
        <Link href="/employer/jobs/new" className="btn btn-primary">
          Post a job
        </Link>
      </div>
      <ul className="space-y-4">
        {jobs.map((job) => (
          <li key={job.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 wrap-break-word">
                <h2 className="font-semibold">
                  <Link href={`/jobs/${job.id}`} className="hover:text-teal-700 hover:underline">
                    {job.title}
                  </Link>
                </h2>
                <p className="text-sm text-stone-600">
                  {job.location}, deadline {formatDate(job.deadline)}
                </p>
              </div>
              {/* An open job past its deadline is hidden from seekers, so say so. */}
              <StatusBadge status={job.status === "open" && job.isExpired ? "expired" : job.status} />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link href={`/employer/jobs/${job.id}/applicants`} className="btn btn-secondary">
                Applicants ({job.applicationCount})
              </Link>
              <Link href={`/employer/jobs/${job.id}/edit`} className="btn btn-secondary">
                Edit
              </Link>
              <JobActions job={job} />
            </div>
          </li>
        ))}
      </ul>
      <Pagination path="/employer" page={page} totalPages={totalPages} />
    </>
  );
}
