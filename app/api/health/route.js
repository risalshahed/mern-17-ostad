import { connectDB } from "@/lib/db";
import { success, error } from "@/lib/response";

export async function GET() {
  try {
    await connectDB();
    return success({ db: "connected" });
  } catch (err) {
    console.error("Health check failed:", err);
    return error(err.message || "Database connection failed", 500);
  }
}
