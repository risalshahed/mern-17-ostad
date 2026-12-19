import { requireUser } from "@/lib/auth";
import { ApiError, handleError, parseBody, successResponse } from "@/lib/response";
import { findById, update } from "@/lib/store";
import { updateCompanySchema } from "@/validators/company";

export async function PATCH(request, { params }) {
  try {
    const user = await requireUser(request, ["employer"]);
    const { id } = await params;

    const company = findById("companies", id);
    if (!company) throw new ApiError("Company not found", 404);
    if (company.ownerId !== user.id) {
      throw new ApiError("You can only update your own company", 403);
    }

    const changes = await parseBody(request, updateCompanySchema);
    return successResponse(update("companies", id, changes));
  } catch (error) {
    return handleError(error);
  }
}
