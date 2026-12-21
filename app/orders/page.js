"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { formatPrice } from "@/lib/format";

const STATUS_STYLES = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function OrdersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?next=/orders");
      return;
    }
    fetch("/api/orders?limit=50")
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) throw new Error(json.message);
        setOrders(json.data.orders);
      })
      .catch((err) => setError(err.message || "Failed to load orders"))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  if (authLoading || loading) {
    return <p className="py-10 text-center text-gray-500">Loading orders...</p>;
  }
  if (error) return <p className="py-10 text-center text-red-600">{error}</p>;
  if (orders.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="text-gray-500">You have no orders yet.</p>
        <Link href="/" className="mt-3 inline-block text-blue-600 hover:underline">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Orders</h1>
      {orders.map((order) => (
        <div key={order._id} className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2">
            <div>
              <p className="text-sm text-gray-500">Order #{order._id.slice(-8)}</p>
              <p className="text-sm text-gray-500">
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${STATUS_STYLES[order.status] || "bg-gray-100"}`}
            >
              {order.status}
            </span>
          </div>
          <ul className="divide-y divide-gray-100 text-sm">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex justify-between py-2">
                <span>{item.name} &times; {item.quantity}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-gray-100 pt-2 font-semibold">
            <span>Total ({order.paymentMethod})</span>
            <span>{formatPrice(order.total)}</span>
          </p>
        </div>
      ))}
    </div>
  );
}
