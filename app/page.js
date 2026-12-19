import Link from "next/link";

export default function HomePage() {
  return (
    <div className="py-10 sm:py-16">
      <h1 className="max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
        Find your next job, or your next hire.
      </h1>
      <p className="mt-4 max-w-lg text-stone-600">
        Search open jobs, apply with a cover letter, and follow the status of each application.
        Employers can post jobs and review applicants.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/jobs" className="btn btn-primary">
          Browse jobs
        </Link>
        <Link href="/employer" className="btn btn-secondary">
          Post a job
        </Link>
      </div>
    </div>
  );
}
