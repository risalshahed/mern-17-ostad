import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { success, error } from "@/lib/response";
import { requireUser } from "@/lib/auth";
import { updateOrderStatusSchema } from "@/validators/order";
import Order from "@/models/Order";
import Product from "@/models/Product";

// PATCH /api/orders/:id  (admin) — update status
export async function PATCH(request, { params }) {
  try {
    await connectDB();

    const { error: authError } = await requireUser(["admin"]);
    if (authError) return authError;

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return error("Invalid order id", 400);

    const body = await request.json().catch(() => null);
    const parsed = updateOrderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }
    const { status } = parsed.data;

    // Cancelled orders are final (stock already returned)
    const order = await Order.findOneAndUpdate(
      { _id: id, status: { $ne: "cancelled" } },
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      const exists = await Order.exists({ _id: id });
      if (!exists) return error("Order not found", 404);
      return error("Cancelled orders cannot be changed", 409);
    }

    // Return stock when an order is cancelled
    if (status === "cancelled") {
      await Product.bulkWrite(
        order.items.map((i) => ({
          updateOne: {
            filter: { _id: i.product },
            update: { $inc: { stock: i.quantity } },
          },
        }))
      );
    }

    return success(order);
  } catch (err) {
    console.error("PATCH /api/orders/[id]", err);
    return error("Something went wrong", 500);
  }
}
