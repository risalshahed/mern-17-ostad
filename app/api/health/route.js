import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { errorResponse, successResponse } from "@/lib/response";

export async function GET() {
  // Always run at request time, never prerender at build.
  await connection();

  try {
    const { connection: db } = await connectDB();
    await db.db.admin().ping();

    return successResponse({ db: "connected" });
  } catch (error) {
    console.error("Health check failed:", error.message);
    return errorResponse("Database connection failed", 500);
  }
}
