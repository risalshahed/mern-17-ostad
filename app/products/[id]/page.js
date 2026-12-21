import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { formatPrice } from "@/lib/format";
import AddToCartButton from "@/components/AddToCartButton";

async function getProduct(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectDB();
  return Product.findOne({ _id: id, isActive: true }).lean();
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<p className="py-10 text-center text-gray-500">Loading product...</p>}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const cartProduct = {
    productId: String(product._id),
    name: product.name,
    price: product.price,
    image: product.image,
    stock: product.stock,
  };

  return (
    <div className="space-y-4">
      <Link href="/" className="text-sm text-blue-600 hover:underline">
        &larr; Back to products
      </Link>
      <div className="grid gap-6 rounded-lg border border-gray-200 bg-white p-4 md:grid-cols-2">
        <img
          src={product.image}
          alt={product.name}
          className="aspect-square w-full rounded-md object-cover"
        />
        <div className="space-y-4">
          <p className="text-sm uppercase text-gray-500">{product.category}</p>
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-2xl font-semibold">{formatPrice(product.price)}</p>
          <p className="text-gray-700">{product.description}</p>
          <AddToCartButton product={cartProduct} />
        </div>
      </div>
    </div>
  );
}
