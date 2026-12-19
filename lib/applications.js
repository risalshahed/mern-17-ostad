// Application rules used by both the API routes and the pages.
import "server-only";
import { getOwnedJob, isJobPublic } from "@/lib/jobs";
import { newestFirst, paginate } from "@/lib/list";
import { findById, findMany } from "@/lib/store";

export function findApplication(jobId, applicantId) {
  return (
    findMany(
      "applications",
      (item) => item.jobId === jobId && item.applicantId === applicantId
    )[0] ?? null
  );
}

export function listJobApplicants(jobId, user, { status, page, limit }) {
  const job = getOwnedJob(jobId, user);
  const matches = findMany(
    "applications",
    (item) => item.jobId === job.id && (!status || item.status === status)
  );

  const { items, ...pageInfo } = paginate(newestFirst(matches), { page, limit });
  const applications = items.map((item) => {
    // Pick only what the employer needs, so nothing private slips through.
    const { name, email } = findById("users", item.applicantId);
    return { ...item, applicant: { name, email } };
  });
  return { applications, ...pageInfo };
}

export function listMyApplications(user, { status, page, limit }) {
  const matches = findMany(
    "applications",
    (item) => item.applicantId === user.id && (!status || item.status === status)
  );

  const { items, ...pageInfo } = paginate(newestFirst(matches), { page, limit });
  const applications = items.map((item) => {
    const job = findById("jobs", item.jobId);
    const company = findById("companies", job.companyId);
    return {
      ...item,
      job: {
        id: job.id,
        title: job.title,
        companyName: company.name,
        // Lets the page avoid linking to a job the seeker can no longer open.
        isAvailable: isJobPublic(job),
      },
    };
  });
  return { applications, ...pageInfo };
}
