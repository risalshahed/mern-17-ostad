import { connectDB } from "@/lib/db";
import { success, error } from "@/lib/response";
import { requireUser } from "@/lib/auth";
import { createOrderSchema, orderQuerySchema } from "@/validators/order";
import Order from "@/models/Order";
import Product from "@/models/Product";

const SHIPPING_FEE = 0;

// GET /api/orders  (customer: own orders, admin: all orders)
export async function GET(request) {
  try {
    await connectDB();

    const { user, error: authError } = await requireUser();
    if (authError) return authError;

    const params = Object.fromEntries(new URL(request.url).searchParams);
    const parsed = orderQuerySchema.safeParse(params);
    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }
    const { status, page, limit } = parsed.data;

    const filter = {};
    if (user.role !== "admin") filter.user = user._id;
    if (status) filter.status = status;

    let query = Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    if (user.role === "admin") query = query.populate("user", "name email");

    const [orders, total] = await Promise.all([
      query.lean(),
      Order.countDocuments(filter),
    ]);

    return success({
      orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error("GET /api/orders", err);
    return error("Something went wrong", 500);
  }
}

// POST /api/orders  (customer) — Cash on Delivery
export async function POST(request) {
  try {
    await connectDB();

    const { user, error: authError } = await requireUser(["customer"]);
    if (authError) return authError;

    const body = await request.json().catch(() => null);
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }
    const { items, shippingAddress } = parsed.data;

    // Merge duplicate products
    const qtyById = new Map();
    for (const { productId, quantity } of items) {
      qtyById.set(productId, (qtyById.get(productId) || 0) + quantity);
    }
    const ids = [...qtyById.keys()];

    // Prices and stock come from the database, never the client
    const products = await Product.find({ _id: { $in: ids }, isActive: true }).lean();
    if (products.length !== ids.length) {
      return error("One or more products not found", 404);
    }

    const orderItems = [];
    let subtotal = 0;
    for (const p of products) {
      const quantity = qtyById.get(String(p._id));
      if (p.stock < quantity) {
        return error(`Not enough stock for "${p.name}"`, 409);
      }
      orderItems.push({
        product: p._id,
        name: p.name,
        price: p.price,
        image: p.image,
        quantity,
      });
      subtotal += p.price * quantity;
    }

    // Reduce stock atomically; roll back on failure
    const reserved = [];
    for (const item of orderItems) {
      const res = await Product.updateOne(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (res.modifiedCount !== 1) {
        await restock(reserved);
        return error(`Not enough stock for "${item.name}"`, 409);
      }
      reserved.push(item);
    }

    try {
      const order = await Order.create({
        user: user._id,
        items: orderItems,
        shippingAddress,
        paymentMethod: "COD",
        subtotal,
        shippingFee: SHIPPING_FEE,
        total: subtotal + SHIPPING_FEE,
      });
      return success(order, 201);
    } catch (err) {
      await restock(reserved);
      throw err;
    }
  } catch (err) {
    console.error("POST /api/orders", err);
    return error("Something went wrong", 500);
  }
}

async function restock(items) {
  if (!items.length) return;
  await Product.bulkWrite(
    items.map((i) => ({
      updateOne: {
        filter: { _id: i.product },
        update: { $inc: { stock: i.quantity } },
      },
    }))
  );
}
