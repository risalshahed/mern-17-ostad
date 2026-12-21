"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";

function validate(form) {
  if (form.name.trim().length < 2) return "Name is required";
  if (form.phone.trim().length < 6) return "Valid phone is required";
  if (!form.address.trim()) return "Address is required";
  if (!form.city.trim()) return "City is required";
  return "";
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { items, ready, subtotal, clearCart } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", address: "", city: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login?next=/checkout");
  }, [authLoading, user, router]);

  // Prefill from profile
  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        name: f.name || user.name || "",
        phone: f.phone || user.phone || "",
        address: f.address || user.address || "",
      }));
    }
  }, [user]);

  if (authLoading || !ready || !user) {
    return <p className="py-10 text-center text-gray-500">Loading...</p>;
  }

  if (user.role !== "customer") {
    return <p className="py-10 text-center text-gray-500">Only customers can place orders.</p>;
  }

  if (items.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="text-gray-500">Your cart is empty.</p>
        <Link href="/" className="mt-3 inline-block text-blue-600 hover:underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate(form);
    if (message) return setError(message);

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          shippingAddress: form,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      clearCart();
      router.push("/orders");
    } catch (err) {
      setError(err.message || "Failed to place order");
      setSubmitting(false);
    }
  }

  const field = (name, label, type = "text") => (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={name}
        type={type}
        value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        className="w-full rounded-md border border-gray-300 px-3 py-2"
        required
      />
    </div>
  );

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-gray-200 bg-white p-4">
        <h1 className="text-xl font-bold">Shipping address</h1>
        {field("name", "Full name")}
        {field("phone", "Phone", "tel")}
        {field("address", "Address")}
        {field("city", "City")}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          disabled={submitting}
          className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "Placing order..." : "Place order (Cash on Delivery)"}
        </button>
      </form>

      <div className="h-fit space-y-3 rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <ul className="divide-y divide-gray-100 text-sm">
          {items.map((i) => (
            <li key={i.productId} className="flex justify-between py-2">
              <span>{i.name} &times; {i.quantity}</span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-gray-200 pt-2 font-semibold">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </p>
        <p className="text-xs text-gray-500">Final total is confirmed by the server.</p>
      </div>
    </div>
  );
}
