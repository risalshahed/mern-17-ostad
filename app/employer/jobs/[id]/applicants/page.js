import Link from "next/link";
import { Suspense } from "react";
import EmptyState from "@/components/EmptyState";
import Loading from "@/components/Loading";
import Pagination from "@/components/Pagination";
import StatusSelect from "@/components/StatusSelect";
import { listJobApplicants } from "@/lib/applications";
import { requirePageUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getOwnedJobForPage } from "@/lib/jobs";
import { readPagination } from "@/lib/response";

export const metadata = { title: "Applicants" };

export default function ApplicantsPage({ params, searchParams }) {
  return (
    <>
      <Link href="/employer" className="link text-sm">
        My Jobs
      </Link>
      <h1 className="page-title mt-2 mb-1">Applicants</h1>
      <Suspense fallback={<Loading label="Loading applicants…" />}>
        <ApplicantList params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ApplicantList({ params, searchParams }) {
  const user = await requirePageUser(["employer"]);
  const { id } = await params;
  const job = getOwnedJobForPage(id, user);
  const { applications, total, page, totalPages } = listJobApplicants(
    id,
    user,
    readPagination(await searchParams)
  );

  return (
    <>
      <p className="mb-5 text-stone-600">{job.title}</p>
      {total === 0 ? (
        <EmptyState
          title="No applicants yet"
          text="People who apply to this job will show up here."
          href="/employer"
          linkLabel="Back to My Jobs"
        />
      ) : (
        <ul className="space-y-4">
          {applications.map(({ id: applicationId, applicant, coverLetter, createdAt, status }) => (
            <li
              key={applicationId}
              className="card flex flex-col gap-4 sm:flex-row sm:justify-between"
            >
              <div className="min-w-0 wrap-break-word">
                <h2 className="font-semibold">{applicant.name}</h2>
                <p className="text-sm text-stone-600">
                  <a href={`mailto:${applicant.email}`} className="link">
                    {applicant.email}
                  </a>
                  , applied {formatDate(createdAt)}
                </p>
                <p className="mt-3 text-sm whitespace-pre-line">{coverLetter}</p>
              </div>
              <div className="shrink-0">
                <StatusSelect applicationId={applicationId} initialStatus={status} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination path={`/employer/jobs/${id}/applicants`} page={page} totalPages={totalPages} />
    </>
  );
}
