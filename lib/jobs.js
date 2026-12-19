// Job and company rules used by both the API routes and the pages,
// so each rule is written only once.
import "server-only";
import { notFound } from "next/navigation";
import { newestFirst, paginate } from "@/lib/list";
import { ApiError } from "@/lib/response";
import { findById, findMany } from "@/lib/store";
import { isInFuture } from "@/validators/job";

export function getCompanyByOwner(userId) {
  return findMany("companies", (company) => company.ownerId === userId)[0] ?? null;
}

// The public sees only open jobs that have not expired,
// and no jobs from blocked employers.
export function isJobPublic(job) {
  return (
    job.status === "open" &&
    isInFuture(job.deadline) &&
    findById("users", job.postedBy)?.isActive === true
  );
}

// Adds the company details that job cards and the details page need.
function withCompany(job) {
  const { id, name, description, location, website } = findById("companies", job.companyId);
  return { ...job, company: { id, name, description, location, website } };
}

function includesText(value, text) {
  return value.toLowerCase().includes(text.toLowerCase());
}

export function listPublicJobs({ search, location, jobType, experienceLevel, page, limit }) {
  const matches = findMany("jobs", isJobPublic)
    .map(withCompany)
    .filter((job) => {
      if (jobType && job.jobType !== jobType) return false;
      if (experienceLevel && job.experienceLevel !== experienceLevel) return false;
      if (location && !includesText(job.location, location)) return false;
      if (search) {
        const searchable = [job.title, job.description, job.company.name, ...job.skills];
        return searchable.some((value) => includesText(value, search));
      }
      return true;
    });

  const { items, ...pageInfo } = paginate(newestFirst(matches), { page, limit });
  return { jobs: items, ...pageInfo };
}

// Returns null for hidden jobs, except for the employer who owns them.
export function getVisibleJob(id, user) {
  const job = findById("jobs", id);
  if (!job) return null;

  const isOwner = user?.id === job.postedBy;
  return isOwner || isJobPublic(job) ? withCompany(job) : null;
}

// Stops an employer from reaching another employer's job by changing the id.
export function getOwnedJob(id, user) {
  const job = findById("jobs", id);
  if (!job) throw new ApiError("Job not found", 404);
  if (job.postedBy !== user.id) {
    throw new ApiError("You can only manage your own jobs", 403);
  }
  return job;
}

// Same check for pages. Another employer's job looks like it does not exist.
export function getOwnedJobForPage(id, user) {
  const job = findById("jobs", id);
  if (job?.postedBy !== user.id) notFound();
  return job;
}

export function listEmployerJobs(user, { status, page, limit }) {
  const ownJobs = findMany(
    "jobs",
    (job) => job.postedBy === user.id && (!status || job.status === status)
  );

  const { items, ...pageInfo } = paginate(newestFirst(ownJobs), { page, limit });
  const jobs = items.map((job) => ({
    ...job,
    isExpired: !isInFuture(job.deadline),
    applicationCount: findMany("applications", (item) => item.jobId === job.id).length,
  }));
  return { jobs, ...pageInfo };
}
