import { z } from "zod";
import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const objectId = z
  .string()
  .refine((v) => mongoose.isValidObjectId(v), "Invalid product id");

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: objectId,
        quantity: z.number().int("Quantity must be a whole number").min(1),
      })
    )
    .min(1, "Order must have at least 1 item")
    .max(50),
  shippingAddress: z.object({
    name: z.string().trim().min(2, "Name is required").max(50),
    phone: z.string().trim().min(6, "Phone is required").max(20),
    address: z.string().trim().min(1, "Address is required").max(200),
    city: z.string().trim().min(1, "City is required").max(50),
  }),
});

export const orderQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});
