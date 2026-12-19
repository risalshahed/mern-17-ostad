import { clearAuthCookie } from "@/lib/auth";
import { handleError, successResponse } from "@/lib/response";

// No login check: logging out twice should simply work.
export async function POST() {
  try {
    await clearAuthCookie();
    return successResponse(null);
  } catch (error) {
    return handleError(error);
  }
}
