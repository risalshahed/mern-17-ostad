import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import Product from "@/models/Product";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

export default async function AdminProductsPage() {
  await requireAdminPage("/admin/products");

  let products = [];
  let loadError = "";
  try {
    await connectDB();
    products = await Product.find().sort({ createdAt: -1 }).lean();
  } catch (err) {
    console.error("Admin products", err);
    loadError = "Failed to load products";
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Products ({products.length})</h2>
        <Link
          href="/admin/products/new"
          className="rounded-md bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
        >
          Add product
        </Link>
      </div>

      {loadError && <p className="py-6 text-center text-red-600">{loadError}</p>}

      {!loadError && products.length === 0 && (
        <p className="py-6 text-center text-gray-500">No products yet.</p>
      )}

      {products.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-3 py-2">Product</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Price</th>
                <th className="px-3 py-2">Stock</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => {
                const id = String(p._id);
                return (
                  <tr key={id}>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-10 w-10 rounded object-cover"
                        />
                        <span className="font-medium">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 capitalize">{p.category}</td>
                    <td className="px-3 py-2">{formatPrice(p.price)}</td>
                    <td className="px-3 py-2">{p.stock}</td>
                    <td className="px-3 py-2">
                      {p.isActive ? (
                        <span className="text-green-700">Active</span>
                      ) : (
                        <span className="text-gray-500">Hidden</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/products/${id}/edit`}
                          className="rounded-md border border-gray-300 px-2 py-1 hover:bg-gray-100"
                        >
                          Edit
                        </Link>
                        <DeleteProductButton id={id} name={p.name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
