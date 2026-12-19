import { z } from "zod";
import { choiceField, paginationFields, textField } from "./common";

export const APPLICATION_STATUSES = ["pending", "reviewed", "shortlisted", "rejected", "hired"];

// Only the cover letter comes from the user. The applicant and the
// starting status are set on the server, so they cannot be faked.
export const applySchema = z.object({
  coverLetter: textField("Cover letter", 20, 2000),
});

export const updateApplicationSchema = z.object({
  status: choiceField("Status", APPLICATION_STATUSES),
});

export const applicationListQuerySchema = z.object({
  status: choiceField("Status", APPLICATION_STATUSES).optional(),
  ...paginationFields,
});
