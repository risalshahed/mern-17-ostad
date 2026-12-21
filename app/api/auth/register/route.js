import { connectDB } from "@/lib/db";
import { success, error } from "@/lib/response";
import { setAuthCookie } from "@/lib/auth";
import { registerSchema } from "@/validators/auth";
import User from "@/models/User";

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }

    const { name, email, password, phone, address } = parsed.data;

    const exists = await User.exists({ email });
    if (exists) return error("Email is already registered", 409);

    // Role is never taken from the client
    const user = await User.create({
      name,
      email,
      password,
      phone,
      address,
      role: "customer",
    });

    await setAuthCookie(user);
    return success(user.toJSON(), 201);
  } catch (err) {
    if (err?.code === 11000) return error("Email is already registered", 409);
    console.error("POST /api/auth/register", err);
    return error("Something went wrong", 500);
  }
}
