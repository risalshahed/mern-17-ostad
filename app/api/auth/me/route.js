import { connectDB } from "@/lib/db";
import { success, error as errorResponse } from "@/lib/response";
import { requireUser } from "@/lib/auth";

export async function GET() {
  try {
    await connectDB();

    const { user, error } = await requireUser();
    if (error) return error;

    return success(user.toJSON());
  } catch (err) {
    console.error("GET /api/auth/me", err);
    return errorResponse("Something went wrong", 500);
  }
}
