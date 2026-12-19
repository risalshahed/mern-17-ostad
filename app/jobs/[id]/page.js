import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ApplyForm from "@/components/ApplyForm";
import Loading from "@/components/Loading";
import StatusBadge from "@/components/StatusBadge";
import { findApplication } from "@/lib/applications";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatLabel, formatSalary } from "@/lib/format";
import { getVisibleJob } from "@/lib/jobs";

export const metadata = { title: "Job details" };

export default function JobPage({ params }) {
  return (
    <>
      <Link href="/jobs" className="link text-sm">
        All jobs
      </Link>
      <Suspense fallback={<Loading label="Loading job…" />}>
        <JobDetails params={params} />
      </Suspense>
    </>
  );
}

async function JobDetails({ params }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const job = getVisibleJob(id, user);
  if (!job) notFound();

  const facts = [
    ["Job type", formatLabel(job.jobType)],
    ["Experience", formatLabel(job.experienceLevel)],
    ["Salary", formatSalary(job.salaryMin, job.salaryMax)],
    ["Apply by", formatDate(job.deadline)],
  ];

  return (
    <div className="mt-4 grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
      <article className="card min-w-0 wrap-break-word">
        <h1 className="page-title">{job.title}</h1>
        <p className="mt-1 text-stone-600">
          {job.company.name}, {job.location}
        </p>
        <dl className="mt-5 grid gap-4 border-y border-stone-200 py-4 text-sm sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-stone-500">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-5 font-semibold">Description</h2>
        <p className="mt-1 whitespace-pre-line">{job.description}</p>
        <h2 className="mt-5 font-semibold">Skills</h2>
        <p className="mt-1">{job.skills.join(", ")}</p>
      </article>

      <div className="min-w-0 space-y-6">
        <section className="card">
          <ApplySection job={job} user={user} />
        </section>
        <section className="card wrap-break-word text-sm">
          <h2 className="text-base font-semibold">{job.company.name}</h2>
          <p className="mt-1 text-stone-600">{job.company.location}</p>
          <p className="mt-2 whitespace-pre-line">{job.company.description}</p>
          {job.company.website && (
            <a
              href={job.company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="link mt-2 inline-block"
            >
              Visit website
            </a>
          )}
        </section>
      </div>
    </div>
  );
}

// What people can do here depends on who they are.
function ApplySection({ job, user }) {
  if (!user) {
    return (
      <>
        <h2 className="font-semibold">Want to apply?</h2>
        <p className="mt-1 mb-4 text-sm text-stone-600">Log in as a job seeker first.</p>
        <Link href="/login" className="btn btn-primary">
          Log in to apply
        </Link>
      </>
    );
  }

  if (user.id === job.postedBy) {
    return (
      <>
        <h2 className="mb-4 font-semibold">This is your job</h2>
        <div className="flex flex-wrap gap-2">
          <Link href={`/employer/jobs/${job.id}/applicants`} className="btn btn-primary">
            Applicants
          </Link>
          <Link href={`/employer/jobs/${job.id}/edit`} className="btn btn-secondary">
            Edit
          </Link>
        </div>
      </>
    );
  }

  if (user.role !== "job_seeker") {
    return <p className="text-sm text-stone-600">Only job seekers can apply to jobs.</p>;
  }

  const application = findApplication(job.id, user.id);
  if (application) {
    return (
      <>
        <h2 className="font-semibold">You applied to this job</h2>
        <p className="mt-2 mb-4 text-sm text-stone-600">
          {formatDate(application.createdAt)} <StatusBadge status={application.status} />
        </p>
        <Link href="/applications" className="link text-sm">
          My Applications
        </Link>
      </>
    );
  }

  return (
    <>
      <h2 className="mb-4 font-semibold">Apply for this job</h2>
      <ApplyForm jobId={job.id} />
    </>
  );
}
