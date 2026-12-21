"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  category: CATEGORIES[0],
  image: "",
  stock: "0",
  isActive: true,
};

function isWholeNumber(value) {
  return /^\d+$/.test(String(value).trim());
}

function validate(form) {
  if (form.name.trim().length < 2) return "Name must be at least 2 characters";
  if (!form.description.trim()) return "Description is required";
  if (!isWholeNumber(form.price)) return "Price must be a whole number (BDT)";
  if (!form.category) return "Category is required";
  try {
    new URL(form.image);
  } catch {
    return "Image must be a valid URL";
  }
  if (!isWholeNumber(form.stock)) return "Stock must be a whole number";
  return "";
}

export default function ProductForm({ product }) {
  const isEdit = Boolean(product);
  const router = useRouter();
  const [form, setForm] = useState(
    isEdit
      ? { ...product, price: String(product.price), stock: String(product.stock) }
      : EMPTY
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate(form);
    if (message) return setError(message);

    setError("");
    setSubmitting(true);
    try {
      const body = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        image: form.image.trim(),
        stock: Number(form.stock),
        isActive: form.isActive,
      };
      const res = await fetch(isEdit ? `/api/products/${product._id}` : "/api/products", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong");
      setSubmitting(false);
    }
  }

  const input = "w-full rounded-md border border-gray-300 px-3 py-2";

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl space-y-4 rounded-lg border border-gray-200 bg-white p-6"
    >
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Name</span>
        <input type="text" value={form.name} onChange={set("name")} className={input} required />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Description</span>
        <textarea
          rows={4}
          value={form.description}
          onChange={set("description")}
          className={input}
          required
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Price (BDT)</span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.price}
            onChange={set("price")}
            className={input}
            required
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Stock</span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={set("stock")}
            className={input}
            required
          />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Category</span>
        <select value={form.category} onChange={set("category")} className={`${input} capitalize`}>
          {/* Keep an existing category that is not in the list */}
          {!CATEGORIES.includes(form.category) && form.category && (
            <option value={form.category}>{form.category}</option>
          )}
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Image URL</span>
        <input type="url" value={form.image} onChange={set("image")} className={input} required />
      </label>
      {form.image && (
        <img src={form.image} alt="Preview" className="h-24 w-24 rounded object-cover" />
      )}

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.isActive} onChange={set("isActive")} />
        <span>Active (visible in store)</span>
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          disabled={submitting}
          className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Add product"}
        </button>
        <Link
          href="/admin/products"
          className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
