import { requireUser } from "@/lib/auth";
import { handleError, successResponse } from "@/lib/response";

// Tells the caller who is logged in. Any role is allowed.
export async function GET(request) {
  try {
    const user = await requireUser(request);
    return successResponse(user);
  } catch (error) {
    return handleError(error);
  }
}
