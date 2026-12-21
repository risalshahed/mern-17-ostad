"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard from "./ProductCard";
import { CATEGORIES } from "@/lib/categories";

export default function ProductList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  const [searchInput, setSearchInput] = useState(search);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (category) query.set("category", category);

    setLoading(true);
    setError("");
    fetch(`/api/products?${query}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) throw new Error(json.message);
        setProducts(json.data.products);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message || "Failed to load products");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, category]);

  function updateQuery(next) {
    const query = new URLSearchParams({ search, category, ...next });
    for (const [key, value] of [...query]) if (!value) query.delete(key);
    router.push(`/?${query}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateQuery({ search: searchInput.trim() });
          }}
          className="flex flex-1 gap-2"
        >
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products..."
            className="flex-1 rounded-md border border-gray-300 px-3 py-2"
          />
          <button className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
            Search
          </button>
        </form>
        <select
          value={category}
          onChange={(e) => updateQuery({ category: e.target.value })}
          className="rounded-md border border-gray-300 px-3 py-2 capitalize"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="py-10 text-center text-gray-500">Loading products...</p>
      ) : error ? (
        <p className="py-10 text-center text-red-600">{error}</p>
      ) : products.length === 0 ? (
        <p className="py-10 text-center text-gray-500">No products found.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
