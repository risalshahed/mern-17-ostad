import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import LoginForm from "@/components/LoginForm";
import { getCurrentUser } from "@/lib/auth";
import { formatLabel, getHomePath } from "@/lib/format";
import { DEMO_ACCOUNTS } from "@/lib/store";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="page-title mb-5">Log in</h1>
      <Suspense fallback={<Loading />}>
        <LoginContent />
      </Suspense>
    </div>
  );
}

async function LoginContent() {
  const user = await getCurrentUser();
  // Logged-in users have no reason to be here.
  if (user) redirect(getHomePath(user.role));

  return (
    <>
      <div className="card">
        <LoginForm />
        <p className="mt-4 text-sm">
          New here?{" "}
          <Link href="/register" className="link">
            Create an account
          </Link>
        </p>
      </div>

      {/* Class demo only: a real app must never show login details. */}
      <section className="mt-6">
        <h2 className="text-sm font-semibold">Demo accounts</h2>
        <dl className="mt-2 divide-y divide-stone-200 text-sm">
          {DEMO_ACCOUNTS.map((account) => (
            <div key={account.email} className="flex flex-wrap justify-between gap-x-4 py-2">
              <dt>{formatLabel(account.role)}</dt>
              <dd className="font-mono">
                {account.email} / {account.password}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
