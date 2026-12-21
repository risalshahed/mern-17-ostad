import { connectDB } from "@/lib/db";
import { success, error } from "@/lib/response";
import { clearAuthCookie } from "@/lib/auth";

export async function POST() {
  try {
    await connectDB();
    await clearAuthCookie();
    return success({ message: "Logged out" });
  } catch (err) {
    console.error("POST /api/auth/logout", err);
    return error("Something went wrong", 500);
  }
}
