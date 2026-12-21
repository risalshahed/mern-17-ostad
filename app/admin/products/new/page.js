import { requireAdminPage } from "@/lib/auth";
import ProductForm from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  await requireAdminPage("/admin/products/new");

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Add product</h2>
      <ProductForm />
    </div>
  );
}
