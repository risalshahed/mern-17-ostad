"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";

export default function AddToCartButton({ product }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (product.stock === 0) {
    return <p className="font-medium text-red-600">Out of stock</p>;
  }

  function handleAdd() {
    addItem(product, quantity);
    setAdded(true);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <label htmlFor="qty" className="text-sm text-gray-700">Quantity</label>
        <input
          id="qty"
          type="number"
          min={1}
          max={product.stock}
          value={quantity}
          onChange={(e) =>
            setQuantity(Math.max(1, Math.min(Number(e.target.value) || 1, product.stock)))
          }
          className="w-20 rounded-md border border-gray-300 px-2 py-1"
        />
        <span className="text-sm text-gray-500">{product.stock} in stock</span>
      </div>
      <button
        onClick={handleAdd}
        className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 sm:w-auto"
      >
        Add to cart
      </button>
      {added && (
        <p className="text-sm text-green-700">
          Added to cart. <Link href="/cart" className="underline">View cart</Link>
        </p>
      )}
    </div>
  );
}
