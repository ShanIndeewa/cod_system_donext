import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for order items fetched from DB)
export const selectOrderItemSchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  orderId: z.string().nullable(),
  productId: z.string().nullable(),
  quantity: z.string(),
  price: z.string(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new order items)
export const insertOrderItemSchema = z.object({
  orderId: z.string().optional(),
  productId: z.string().optional(),
  quantity: z.string().min(1, "Quantity is required"),
  price: z.string().min(1, "Price is required"),
});

// Update schema (for updating existing order items)
export const updateOrderItemSchema = z
  .object({
    orderId: z.string().optional(),
    productId: z.string().optional(),
    quantity: z.string().optional(),
    price: z.string().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all order items route -> Schema
const getAllOrderItemsResponseSchema = getPaginatedSchema(z.array(selectOrderItemSchema));

// Type exports
export type SelectOrderItemT = z.infer<typeof selectOrderItemSchema>;
export type InsertOrderItemT = z.infer<typeof insertOrderItemSchema>;
export type UpdateOrderItemT = z.infer<typeof updateOrderItemSchema>;
export type GetAllOrderItemsResponseT = z.infer<typeof getAllOrderItemsResponseSchema>;
