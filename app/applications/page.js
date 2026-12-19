import Link from "next/link";
import { Suspense } from "react";
import EmptyState from "@/components/EmptyState";
import Loading from "@/components/Loading";
import Pagination from "@/components/Pagination";
import StatusBadge from "@/components/StatusBadge";
import { listMyApplications } from "@/lib/applications";
import { requirePageUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { readPagination } from "@/lib/response";

export const metadata = { title: "My Applications" };

export default function ApplicationsPage({ searchParams }) {
  return (
    <>
      <h1 className="page-title mb-5">My Applications</h1>
      <Suspense fallback={<Loading label="Loading applications…" />}>
        <ApplicationList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ApplicationList({ searchParams }) {
  const user = await requirePageUser(["job_seeker"]);
  const { applications, total, page, totalPages } = listMyApplications(
    user,
    readPagination(await searchParams)
  );

  if (total === 0) {
    return (
      <EmptyState
        title="You have not applied to any jobs yet"
        text="Jobs you apply to will show up here with their status."
        href="/jobs"
        linkLabel="Browse jobs"
      />
    );
  }

  return (
    <>
      <ul className="space-y-4">
        {applications.map(({ id, job, status, createdAt, coverLetter }) => (
          <li key={id} className="card wrap-break-word">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold">
                  {job.isAvailable ? (
                    <Link href={`/jobs/${job.id}`} className="hover:text-teal-700 hover:underline">
                      {job.title}
                    </Link>
                  ) : (
                    job.title
                  )}
                </h2>
                <p className="text-sm text-stone-600">
                  {job.companyName}, applied {formatDate(createdAt)}
                </p>
                {!job.isAvailable && (
                  <p className="text-sm text-stone-500">This job no longer accepts applications.</p>
                )}
              </div>
              <StatusBadge status={status} />
            </div>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-teal-700">Cover letter</summary>
              <p className="mt-2 whitespace-pre-line">{coverLetter}</p>
            </details>
          </li>
        ))}
      </ul>
      <Pagination path="/applications" page={page} totalPages={totalPages} />
    </>
  );
}
