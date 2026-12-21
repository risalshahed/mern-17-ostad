import { z } from "zod";

const productFields = {
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  description: z.string().trim().min(1, "Description is required"),
  price: z.number().int("Price must be a whole number").min(0),
  category: z.string().trim().toLowerCase().min(1, "Category is required"),
  image: z.url("Image must be a valid URL"),
  stock: z.number().int("Stock must be a whole number").min(0),
  isActive: z.boolean(),
};

export const createProductSchema = z.object({
  ...productFields,
  stock: productFields.stock.default(0),
  isActive: productFields.isActive.default(true),
});

export const updateProductSchema = z
  .object(productFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Nothing to update",
  });

export const productQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().toLowerCase().max(50).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});
