import Link from "next/link";
import mongoose from "mongoose";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import ProductForm from "@/components/admin/ProductForm";

export default async function EditProductPage({ params }) {
  const { id } = await params;
  await requireAdminPage(`/admin/products/${id}/edit`);

  let product = null;
  let loadError = "";
  if (mongoose.isValidObjectId(id)) {
    try {
      await connectDB();
      product = await Product.findById(id).lean();
    } catch (err) {
      console.error("Admin edit product", err);
      loadError = "Failed to load product";
    }
  }

  if (loadError || !product) {
    return (
      <div className="py-6 text-center">
        <p className={loadError ? "text-red-600" : "text-gray-500"}>
          {loadError || "Product not found."}
        </p>
        <Link href="/admin/products" className="mt-3 inline-block text-blue-600 hover:underline">
          Back to products
        </Link>
      </div>
    );
  }

  const initial = {
    _id: String(product._id),
    name: product.name,
    description: product.description,
    price: product.price,
    category: product.category,
    image: product.image,
    stock: product.stock,
    isActive: product.isActive,
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Edit product</h2>
      <ProductForm product={initial} />
    </div>
  );
}
