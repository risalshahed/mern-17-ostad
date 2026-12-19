import { Suspense } from "react";
import CompanyForm from "@/components/CompanyForm";
import Loading from "@/components/Loading";
import { requirePageUser } from "@/lib/auth";
import { getCompanyByOwner } from "@/lib/jobs";

export const metadata = { title: "Company" };

export default function CompanyPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="page-title mb-5">Company</h1>
      <Suspense fallback={<Loading />}>
        <CompanyContent />
      </Suspense>
    </div>
  );
}

async function CompanyContent() {
  const user = await requirePageUser(["employer"]);
  const company = getCompanyByOwner(user.id);
  // The key makes the form show the latest saved values.
  return <CompanyForm key={JSON.stringify(company)} company={company} />;
}
