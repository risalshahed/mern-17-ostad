import { Suspense } from "react";
import JobForm from "@/components/JobForm";
import Loading from "@/components/Loading";
import { requirePageUser } from "@/lib/auth";
import { getOwnedJobForPage } from "@/lib/jobs";

export const metadata = { title: "Edit job" };

export default function EditJobPage({ params }) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="page-title mb-5">Edit job</h1>
      <Suspense fallback={<Loading label="Loading job…" />}>
        <EditJobContent params={params} />
      </Suspense>
    </div>
  );
}

async function EditJobContent({ params }) {
  const user = await requirePageUser(["employer"]);
  const { id } = await params;
  const job = getOwnedJobForPage(id, user);
  // The key makes the form show the latest saved values.
  return <JobForm key={JSON.stringify(job)} job={job} />;
}
