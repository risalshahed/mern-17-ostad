import { z } from "zod";
import { choiceField, hasChanges, paginationFields, textField } from "./common";

export const JOB_TYPES = ["full_time", "part_time", "contract", "internship", "remote"];
export const EXPERIENCE_LEVELS = ["entry", "mid", "senior"];
export const JOB_STATUSES = ["open", "closed"];

function salaryField(label) {
  return z
    .number({ error: `${label} must be a number` })
    .int({ error: `${label} must be a whole number` })
    .min(0, { error: `${label} cannot be negative` });
}

const jobFields = z.object({
  title: textField("Title", 3, 100),
  description: textField("Description", 20, 5000),
  skills: z
    .array(textField("Skill", 1, 50), { error: "Skills must be a list" })
    .min(1, { error: "Add at least one skill" })
    .max(20, { error: "Add at most 20 skills" }),
  location: textField("Location", 2, 100),
  jobType: choiceField("Job type", JOB_TYPES),
  experienceLevel: choiceField("Experience level", EXPERIENCE_LEVELS),
  salaryMin: salaryField("Minimum salary"),
  salaryMax: salaryField("Maximum salary"),
  // Sent as YYYY-MM-DD. The job stays open until the end of that day.
  deadline: z.iso
    .date({ error: "Deadline must be a valid date (YYYY-MM-DD)" })
    .transform((date) => `${date}T23:59:59.999Z`),
});

export function isSalaryRangeValid({ salaryMin, salaryMax }) {
  if (salaryMin === undefined || salaryMax === undefined) return true;
  return salaryMin <= salaryMax;
}

export function isInFuture(deadline) {
  return new Date(deadline).getTime() > Date.now();
}

export const SALARY_RANGE_ERROR = "Maximum salary cannot be less than minimum salary";
export const DEADLINE_ERROR = "Deadline must be in the future";

export const createJobSchema = jobFields
  .refine(isSalaryRangeValid, { error: SALARY_RANGE_ERROR, path: ["salaryMax"] })
  .refine((job) => isInFuture(job.deadline), { error: DEADLINE_ERROR, path: ["deadline"] });

// The deadline is checked in the route instead, because an expired job
// can still be edited as long as its old deadline is not changed.
export const updateJobSchema = jobFields
  .partial()
  .extend({ status: choiceField("Status", JOB_STATUSES).optional() })
  .refine(hasChanges, { error: "Send at least one field to update" })
  .refine(isSalaryRangeValid, { error: SALARY_RANGE_ERROR, path: ["salaryMax"] });

const searchText = z.string().trim().max(100, { error: "Search text is too long" }).optional();

export const jobListQuerySchema = z.object({
  search: searchText,
  location: searchText,
  jobType: choiceField("Job type", JOB_TYPES).optional(),
  experienceLevel: choiceField("Experience level", EXPERIENCE_LEVELS).optional(),
  ...paginationFields,
});

export const employerJobListQuerySchema = z.object({
  status: choiceField("Status", JOB_STATUSES).optional(),
  ...paginationFields,
});
