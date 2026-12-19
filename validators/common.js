// Pagination rules shared by every list endpoint.
import { z } from "zod";

export const paginationFields = {
  page: z.coerce
    .number({ error: "Page must be a number" })
    .int({ error: "Page must be a whole number" })
    .min(1, { error: "Page must be 1 or more" })
    .default(1),
  // The maximum stops one request from asking for everything.
  limit: z.coerce
    .number({ error: "Limit must be a number" })
    .int({ error: "Limit must be a whole number" })
    .min(1, { error: "Limit must be 1 or more" })
    .max(50, { error: "Limit must be 50 or less" })
    .default(10),
};

// Text with a clear message for missing, too short, and too long values.
export function textField(label, min, max) {
  return z
    .string({ error: `${label} is required` })
    .trim()
    .min(min, { error: `${label} must be at least ${min} characters` })
    .max(max, { error: `${label} must be at most ${max} characters` });
}

export function choiceField(label, options) {
  return z.enum(options, { error: `${label} must be one of: ${options.join(", ")}` });
}

// An update with no known fields is almost always a mistake in the request.
export function hasChanges(data) {
  return Object.keys(data).length > 0;
}
