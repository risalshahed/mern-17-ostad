import { Suspense } from "react";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";

async function AdminGate({ children }) {
  await requireAdminPage();
  return children;
}

export default function AdminLayout({ children }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 border-b border-gray-200 pb-3">
        <h1 className="text-xl font-bold">Admin</h1>
        <Link href="/admin/products" className="text-sm text-gray-700 hover:text-blue-600">
          Products
        </Link>
        <Link href="/admin/orders" className="text-sm text-gray-700 hover:text-blue-600">
          Orders
        </Link>
      </div>
      <Suspense fallback={<p className="py-10 text-center text-gray-500">Loading...</p>}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </div>
  );
}
