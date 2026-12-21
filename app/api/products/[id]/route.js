import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { success, error } from "@/lib/response";
import { requireUser } from "@/lib/auth";
import { updateProductSchema } from "@/validators/product";
import Product from "@/models/Product";

const isValidId = (id) => mongoose.isValidObjectId(id);

// GET /api/products/:id  (public)
export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;
    if (!isValidId(id)) return error("Invalid product id", 400);

    const product = await Product.findOne({ _id: id, isActive: true }).lean();
    if (!product) return error("Product not found", 404);

    return success(product);
  } catch (err) {
    console.error("GET /api/products/[id]", err);
    return error("Something went wrong", 500);
  }
}

// PATCH /api/products/:id  (admin)
export async function PATCH(request, { params }) {
  try {
    await connectDB();

    const { error: authError } = await requireUser(["admin"]);
    if (authError) return authError;

    const { id } = await params;
    if (!isValidId(id)) return error("Invalid product id", 400);

    const body = await request.json().catch(() => null);
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }

    const product = await Product.findById(id);
    if (!product) return error("Product not found", 404);

    // save() (not findByIdAndUpdate) so the slug hook runs on rename
    product.set(parsed.data);
    await product.save();

    return success(product);
  } catch (err) {
    if (err?.code === 11000) {
      return error("A product with this name already exists", 409);
    }
    console.error("PATCH /api/products/[id]", err);
    return error("Something went wrong", 500);
  }
}

// DELETE /api/products/:id  (admin)
export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const { error: authError } = await requireUser(["admin"]);
    if (authError) return authError;

    const { id } = await params;
    if (!isValidId(id)) return error("Invalid product id", 400);

    const product = await Product.findByIdAndDelete(id);
    if (!product) return error("Product not found", 404);

    return success({ _id: product._id });
  } catch (err) {
    console.error("DELETE /api/products/[id]", err);
    return error("Something went wrong", 500);
  }
}
