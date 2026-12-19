import { hashPassword, removePassword, setAuthCookie } from "@/lib/auth";
import { ApiError, handleError, parseBody, successResponse } from "@/lib/response";
import { create, findMany } from "@/lib/store";
import { registerSchema } from "@/validators/auth";

export async function POST(request) {
  try {
    const { name, email, password, role } = await parseBody(request, registerSchema);

    // Hash first: with no waiting between the email check and the save,
    // two requests at the same time cannot both use the same email.
    const hashedPassword = await hashPassword(password);

    if (findMany("users", (user) => user.email === email).length > 0) {
      throw new ApiError("This email is already registered", 409);
    }

    const user = create("users", {
      name,
      email,
      password: hashedPassword,
      role,
      isActive: true,
    });

    // Log in right away, so new users do not have to type everything again.
    await setAuthCookie(user);
    return successResponse(removePassword(user), 201);
  } catch (error) {
    return handleError(error);
  }
}
