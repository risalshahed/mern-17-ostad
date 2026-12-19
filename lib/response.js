// Keeps every API response in the same format, so the frontend
// can always check "success" first.
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { paginationFields } from "@/validators/common";

// Throw this inside a route to stop and send a specific status code.
export class ApiError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function successResponse(data, status = 200) {
  return Response.json({ success: true, data }, { status });
}

export function errorResponse(message, status = 400) {
  return Response.json({ success: false, message }, { status });
}

// Use in the catch block of every route.
export function handleError(error) {
  // Next.js uses special errors internally; those must not be swallowed.
  unstable_rethrow(error);

  if (error instanceof ApiError) {
    return errorResponse(error.message, error.status);
  }

  // Log the real error for us, but hide the details from the user.
  console.error(error);
  return errorResponse("Something went wrong", 500);
}

// Shows the first problem only, because the API format has one message.
function validate(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new ApiError(result.error.issues[0].message, 400);
  }
  return result.data;
}

export async function parseBody(request, schema) {
  let body;
  try {
    body = await request.json();
  } catch {
    throw new ApiError("Request body must be valid JSON", 400);
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError("Request body must be a JSON object", 400);
  }
  return validate(schema, body);
}

// An empty filter like ?jobType= means "no filter", not a wrong value.
export function cleanQuery(query) {
  return Object.fromEntries(
    Object.entries(query)
      .map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
      .filter(([, value]) => value !== undefined && value !== "")
  );
}

export function parseQuery(request, schema) {
  return validate(schema, cleanQuery(Object.fromEntries(request.nextUrl.searchParams)));
}

// For page lists: a wrong ?page= in the URL simply opens the first page.
export function readPagination(searchParams) {
  const schema = z.object(paginationFields);
  return schema.safeParse(cleanQuery(searchParams)).data ?? schema.parse({});
}
