import { z } from "zod";
import { hasChanges, textField } from "./common";

export const createCompanySchema = z.object({
  name: textField("Company name", 2, 100),
  description: textField("Description", 10, 2000),
  location: textField("Location", 2, 100),
  // Only http/https, because this becomes a link that other users click.
  website: z
    .union([
      z.literal(""),
      z.url({ protocol: /^https?$/, error: "Website must start with http:// or https://" }),
    ], { error: "Website must start with http:// or https://" })
    .optional(),
});

export const updateCompanySchema = createCompanySchema
  .partial()
  .refine(hasChanges, { error: "Send at least one field to update" });
