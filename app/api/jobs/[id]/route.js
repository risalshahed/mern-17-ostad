import { getCurrentUser, requireUser } from "@/lib/auth";
import { getOwnedJob, getVisibleJob } from "@/lib/jobs";
import { ApiError, handleError, parseBody, successResponse } from "@/lib/response";
import { findMany, remove, update } from "@/lib/store";
import {
  DEADLINE_ERROR,
  SALARY_RANGE_ERROR,
  isInFuture,
  isSalaryRangeValid,
  updateJobSchema,
} from "@/validators/job";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    // Login is optional here: it only lets owners see their closed jobs.
    const job = getVisibleJob(id, await getCurrentUser());
    if (!job) throw new ApiError("Job not found", 404);

    return successResponse(job);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request, { params }) {
  try {
    const user = await requireUser(request, ["employer"]);
    const { id } = await params;
    getOwnedJob(id, user);

    const changes = await parseBody(request, updateJobSchema);
    // Read again, because the job could change while the body was loading.
    const job = getOwnedJob(id, user);

    // The edit form always sends the deadline, so the same day means "no change".
    if (changes.deadline?.slice(0, 10) === job.deadline.slice(0, 10)) {
      delete changes.deadline;
    }

    // Check the final result, because only one of the two salaries may be sent.
    const updatedJob = { ...job, ...changes };
    if (!isSalaryRangeValid(updatedJob)) {
      throw new ApiError(SALARY_RANGE_ERROR, 400);
    }

    const isReopening = job.status === "closed" && changes.status === "open";
    if ((changes.deadline || isReopening) && !isInFuture(updatedJob.deadline)) {
      throw new ApiError(DEADLINE_ERROR, 400);
    }

    return successResponse(update("jobs", id, changes));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await requireUser(request, ["employer"]);
    const { id } = await params;
    getOwnedJob(id, user);

    // Deleting would break the applicants' history, so closing is the safe option.
    if (findMany("applications", (item) => item.jobId === id).length > 0) {
      throw new ApiError("This job has applications. Close it instead of deleting it", 409);
    }

    remove("jobs", id);
    return successResponse({ id });
  } catch (error) {
    return handleError(error);
  }
}
