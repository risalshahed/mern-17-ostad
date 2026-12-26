import bcrypt from "bcryptjs";
import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { errorResponse, successResponse } from "@/lib/response";
import Question from "@/models/Question";
import User from "@/models/User";
import { seedQuestions } from "./questions";

const DEMO_USER = { name: "Demo User", email: "demo@interview.com", password: "demo123" };

export async function GET() {
  // Always run at request time, never prerender at build.
  await connection();

  if (process.env.NODE_ENV !== "development") {
    return errorResponse("Not found", 404);
  }

  try {
    await connectDB();

    await Question.deleteMany({});
    const questions = await Question.insertMany(seedQuestions);

    const demoExists = await User.exists({ email: DEMO_USER.email });
    if (!demoExists) {
      const password = await bcrypt.hash(DEMO_USER.password, 10);
      await User.create({ ...DEMO_USER, password });
    }

    return successResponse({
      questions: questions.length,
      demoUser: demoExists ? "already exists" : "created",
    });
  } catch (error) {
    console.error("Seed failed:", error.message);
    return errorResponse("Seeding failed", 500);
  }
}
