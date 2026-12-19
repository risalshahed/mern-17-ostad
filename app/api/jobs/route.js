import { requireUser } from "@/lib/auth";
import { getCompanyByOwner, listPublicJobs } from "@/lib/jobs";
import { ApiError, handleError, parseBody, parseQuery, successResponse } from "@/lib/response";
import { create } from "@/lib/store";
import { createJobSchema, jobListQuerySchema } from "@/validators/job";

// Public job list with search, filters, and pagination.
export async function GET(request) {
  try {
    const query = parseQuery(request, jobListQuerySchema);
    return successResponse(listPublicJobs(query));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request) {
  try {
    const user = await requireUser(request, ["employer"]);
    const data = await parseBody(request, createJobSchema);

    const company = getCompanyByOwner(user.id);
    if (!company) throw new ApiError("Create your company before posting a job", 409);

    // The owner comes from the login, never from the request body.
    const job = create("jobs", {
      ...data,
      companyId: company.id,
      postedBy: user.id,
      status: "open",
    });
    return successResponse(job, 201);
  } catch (error) {
    return handleError(error);
  }
}
