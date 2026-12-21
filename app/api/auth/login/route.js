import { connectDB } from "@/lib/db";
import { success, error } from "@/lib/response";
import { setAuthCookie } from "@/lib/auth";
import { loginSchema } from "@/validators/auth";
import User from "@/models/User";

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }

    const { email, password } = parsed.data;

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return error("Invalid email or password", 401);
    }

    await setAuthCookie(user);
    return success(user.toJSON());
  } catch (err) {
    console.error("POST /api/auth/login", err);
    return error("Something went wrong", 500);
  }
}
