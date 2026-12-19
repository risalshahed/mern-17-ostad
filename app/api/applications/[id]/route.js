import { requireUser } from "@/lib/auth";
import { getOwnedJob } from "@/lib/jobs";
import { ApiError, handleError, parseBody, successResponse } from "@/lib/response";
import { findById, update } from "@/lib/store";
import { updateApplicationSchema } from "@/validators/application";

// The employer who owns the job changes an application's status.
export async function PATCH(request, { params }) {
  try {
    const user = await requireUser(request, ["employer"]);
    const { id } = await params;

    const application = findById("applications", id);
    if (!application) throw new ApiError("Application not found", 404);
    // Throws 403 if the job belongs to another employer.
    getOwnedJob(application.jobId, user);

    const { status } = await parseBody(request, updateApplicationSchema);
    return successResponse(update("applications", id, { status }));
  } catch (error) {
    return handleError(error);
  }
}
