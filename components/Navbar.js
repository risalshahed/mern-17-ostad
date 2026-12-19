import Link from "next/link";
import { Suspense } from "react";
import LogoutButton from "@/components/LogoutButton";
import { getCurrentUser } from "@/lib/auth";

// Extra links for each role. Everyone also gets "Jobs".
const ROLE_LINKS = {
  job_seeker: [{ href: "/applications", label: "My Applications" }],
  employer: [
    { href: "/employer", label: "My Jobs" },
    { href: "/employer/company", label: "Company" },
  ],
  admin: [],
};

const linkStyle = "text-sm text-stone-700 hover:text-teal-700";

export default function Navbar() {
  return (
    <header className="border-b border-stone-200 bg-white">
      <nav
        aria-label="Main"
        className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3"
      >
        <Link href="/" className="font-semibold text-teal-800">
          Job Portal
        </Link>
        <Link href="/jobs" className={linkStyle}>
          Jobs
        </Link>
        {/* Reading the login cookie takes a request, so this part streams in. */}
        <Suspense fallback={null}>
          <UserLinks />
        </Suspense>
      </nav>
    </header>
  );
}

async function UserLinks() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="ml-auto flex items-center gap-4">
        <Link href="/login" className={linkStyle}>
          Log in
        </Link>
        <Link href="/register" className="btn btn-primary">
          Register
        </Link>
      </div>
    );
  }

  return (
    <>
      {ROLE_LINKS[user.role].map((link) => (
        <Link key={link.href} href={link.href} className={linkStyle}>
          {link.label}
        </Link>
      ))}
      <div className="ml-auto flex items-center gap-4">
        <span className="max-w-40 truncate text-sm text-stone-500">{user.name}</span>
        <LogoutButton />
      </div>
    </>
  );
}
