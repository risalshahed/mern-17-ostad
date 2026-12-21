"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, ready, subtotal, updateQuantity, removeItem } = useCart();

  if (!ready) return <p className="py-10 text-center text-gray-500">Loading cart...</p>;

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

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Your Cart</h1>
      <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
        {items.map((item) => (
          <li key={item.productId} className="flex gap-3 p-3">
            <img src={item.image} alt={item.name} className="h-20 w-20 rounded object-cover" />
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Link href={`/products/${item.productId}`} className="font-medium hover:text-blue-600">
                  {item.name}
                </Link>
                <p className="text-sm text-gray-600">{formatPrice(item.price)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  className="h-8 w-8 rounded border border-gray-300 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="w-8 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  disabled={item.quantity >= item.stock}
                  className="h-8 w-8 rounded border border-gray-300 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  +
                </button>
                <span className="w-24 text-right font-medium">
                  {formatPrice(item.price * item.quantity)}
                </span>
                <button
                  onClick={() => removeItem(item.productId)}
                  className="ml-2 text-sm text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-end gap-3">
        <p className="text-lg">
          Subtotal: <span className="font-semibold">{formatPrice(subtotal)}</span>
        </p>
        <Link
          href="/checkout"
          className="rounded-md bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700"
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
