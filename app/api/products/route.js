import { connectDB } from "@/lib/db";
import { success, error } from "@/lib/response";
import { requireUser } from "@/lib/auth";
import { createProductSchema, productQuerySchema } from "@/validators/product";
import Product from "@/models/Product";

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/products?search=&category=&page=&limit=  (public)
export async function GET(request) {
  try {
    await connectDB();

    const params = Object.fromEntries(request.nextUrl.searchParams);
    // Treat empty query values as "not set"
    for (const key in params) if (params[key] === "") delete params[key];

    const parsed = productQuerySchema.safeParse(params);
    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }

    const { search, category, page, limit } = parsed.data;

    const filter = { isActive: true };
    if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
    if (category) filter.category = category;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return success({
      products,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("GET /api/products", err);
    return error("Something went wrong", 500);
  }
}

// POST /api/products  (admin)
export async function POST(request) {
  try {
    await connectDB();

    const { error: authError } = await requireUser(["admin"]);
    if (authError) return authError;

    const body = await request.json().catch(() => null);
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }

    const product = await Product.create(parsed.data);
    return success(product, 201);
  } catch (err) {
    if (err?.code === 11000) {
      return error("A product with this name already exists", 409);
    }
    console.error("POST /api/products", err);
    return error("Something went wrong", 500);
  }
}
