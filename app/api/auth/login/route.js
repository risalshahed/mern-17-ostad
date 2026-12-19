import { removePassword, setAuthCookie, verifyPassword } from "@/lib/auth";
import { ApiError, handleError, parseBody, successResponse } from "@/lib/response";
import { findMany } from "@/lib/store";
import { loginSchema } from "@/validators/auth";

export async function POST(request) {
  try {
    const { email, password } = await parseBody(request, loginSchema);
    const user = findMany("users", (item) => item.email === email)[0];

    // Same message for both cases, so nobody can guess which emails exist.
    if (!user || !(await verifyPassword(password, user.password))) {
      throw new ApiError("Invalid email or password", 401);
    }
    if (!user.isActive) {
      throw new ApiError("Your account has been blocked", 403);
    }

    await setAuthCookie(user);
    return successResponse(removePassword(user));
  } catch (error) {
    return handleError(error);
  }
}
