import { listMyApplications } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { handleError, parseQuery, successResponse } from "@/lib/response";
import { applicationListQuerySchema } from "@/validators/application";

// A job seeker sees only their own applications.
export async function GET(request) {
  try {
    const user = await requireUser(request, ["job_seeker"]);
    const query = parseQuery(request, applicationListQuerySchema);
    return successResponse(listMyApplications(user, query));
  } catch (error) {
    return handleError(error);
  }
}
