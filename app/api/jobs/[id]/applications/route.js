import { findApplication, listJobApplicants } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { ApiError, handleError, parseBody, parseQuery, successResponse } from "@/lib/response";
import { create, findById } from "@/lib/store";
import { applicationListQuerySchema, applySchema } from "@/validators/application";
import { isInFuture } from "@/validators/job";

// The employer who owns the job sees who applied.
export async function GET(request, { params }) {
  try {
    const user = await requireUser(request, ["employer"]);
    const { id } = await params;
    const query = parseQuery(request, applicationListQuerySchema);
    return successResponse(listJobApplicants(id, user, query));
  } catch (error) {
    return handleError(error);
  }
}

// A job seeker applies to the job.
export async function POST(request, { params }) {
  try {
    const user = await requireUser(request, ["job_seeker"]);
    const { id } = await params;
    const { coverLetter } = await parseBody(request, applySchema);

    // There is no waiting from here to the save, so a double click
    // cannot create two applications.
    const job = findById("jobs", id);
    // Jobs from blocked employers are hidden, so treat them as missing.
    if (!job || !findById("users", job.postedBy)?.isActive) {
      throw new ApiError("Job not found", 404);
    }
    if (findApplication(id, user.id)) {
      throw new ApiError("You have already applied to this job", 409);
    }
    if (job.status !== "open") {
      throw new ApiError("This job is closed", 409);
    }
    if (!isInFuture(job.deadline)) {
      throw new ApiError("The deadline for this job has passed", 409);
    }

    const application = create("applications", {
      jobId: id,
      applicantId: user.id,
      coverLetter,
      status: "pending",
    });
    return successResponse(application, 201);
  } catch (error) {
    return handleError(error);
  }
}
