import { Suspense } from "react";
import EmptyState from "@/components/EmptyState";
import JobForm from "@/components/JobForm";
import Loading from "@/components/Loading";
import { requirePageUser } from "@/lib/auth";
import { getCompanyByOwner } from "@/lib/jobs";

export const metadata = { title: "Post a job" };

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="page-title mb-5">Post a job</h1>
      <Suspense fallback={<Loading />}>
        <NewJobContent />
      </Suspense>
    </div>
  );
}

async function NewJobContent() {
  const user = await requirePageUser(["employer"]);

  // Check before the form, so nobody fills it in only to get an error.
  if (!getCompanyByOwner(user.id)) {
    return (
      <EmptyState
        title="Create your company first"
        text="Job seekers will see it on every job you post."
        href="/employer/company"
        linkLabel="Create company"
      />
    );
  }

  return <JobForm />;
}
