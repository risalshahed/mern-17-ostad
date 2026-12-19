import { requireUser } from "@/lib/auth";
import { getCompanyByOwner } from "@/lib/jobs";
import { ApiError, handleError, parseBody, successResponse } from "@/lib/response";
import { create } from "@/lib/store";
import { createCompanySchema } from "@/validators/company";

// Returns the logged-in employer's own company.
export async function GET(request) {
  try {
    const user = await requireUser(request, ["employer"]);
    const company = getCompanyByOwner(user.id);
    if (!company) throw new ApiError("You have not created a company yet", 404);

    return successResponse(company);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request) {
  try {
    const user = await requireUser(request, ["employer"]);
    const data = await parseBody(request, createCompanySchema);

    // Each employer has one company, so every job has a clear owner.
    if (getCompanyByOwner(user.id)) {
      throw new ApiError("You already have a company", 409);
    }

    const company = create("companies", {
      ...data,
      website: data.website ?? "",
      ownerId: user.id,
    });
    return successResponse(company, 201);
  } catch (error) {
    return handleError(error);
  }
}
