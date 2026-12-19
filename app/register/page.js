import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import RegisterForm from "@/components/RegisterForm";
import { getCurrentUser } from "@/lib/auth";
import { getHomePath } from "@/lib/format";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="page-title mb-5">Create an account</h1>
      <Suspense fallback={<Loading />}>
        <RegisterContent />
      </Suspense>
    </div>
  );
}

async function RegisterContent() {
  const user = await getCurrentUser();
  // Logged-in users already have an account.
  if (user) redirect(getHomePath(user.role));

  return (
    <div className="card">
      <RegisterForm />
      <p className="mt-4 text-sm">
        Already registered?{" "}
        <Link href="/login" className="link">
          Log in
        </Link>
      </p>
    </div>
  );
}
