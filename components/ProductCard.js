import Link from "next/link";
import { formatPrice } from "@/lib/format";

export default function ProductCard({ product }) {
  return (
    <Link
      href={`/products/${product._id}`}
      className="group overflow-hidden rounded-lg border border-gray-200 bg-white hover:shadow-md"
    >
      <img
        src={product.image}
        alt={product.name}
        className="aspect-square w-full object-cover"
      />
      <div className="p-3">
        <p className="text-xs uppercase text-gray-500">{product.category}</p>
        <h3 className="mt-1 line-clamp-1 font-medium text-gray-900 group-hover:text-blue-600">
          {product.name}
        </h3>
        <p className="mt-1 font-semibold text-gray-900">{formatPrice(product.price)}</p>
        {product.stock === 0 && <p className="mt-1 text-xs text-red-600">Out of stock</p>}
      </div>
    </Link>
  );
}
