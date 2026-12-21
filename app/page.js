import { Suspense } from "react";
import ProductList from "@/components/ProductList";

export default function Home() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Products</h1>
      <Suspense fallback={<p className="py-10 text-center text-gray-500">Loading...</p>}>
        <ProductList />
      </Suspense>
    </div>
  );
}
