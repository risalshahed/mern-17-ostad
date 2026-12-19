import { requireUser } from "@/lib/auth";
import { listEmployerJobs } from "@/lib/jobs";
import { handleError, parseQuery, successResponse } from "@/lib/response";
import { employerJobListQuerySchema } from "@/validators/job";

// Unlike the public list, this also includes closed and expired jobs.
export async function GET(request) {
  try {
    const user = await requireUser(request, ["employer"]);
    const query = parseQuery(request, employerJobListQuerySchema);
    return successResponse(listEmployerJobs(user, query));
  } catch (error) {
    return handleError(error);
  }
}
