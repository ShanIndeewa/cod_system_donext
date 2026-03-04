import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for inventory fetched from DB)
export const selectInventorySchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  productId: z.string().nullable(),
  warehouseId: z.string().nullable(),
  stock: z.string(), // stored as text → parsed as number in application
  lowStockAlert: z.boolean().nullable(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new inventory)
export const insertInventorySchema = z.object({
  productId: z.string().optional(),
  warehouseId: z.string().optional(),
  stock: z.string().min(1, "Stock is required"),
  lowStockAlert: z.boolean().default(false),
});

// Update schema (for updating existing inventory)
export const updateInventorySchema = z
  .object({
    productId: z.string().optional(),
    warehouseId: z.string().optional(),
    stock: z.string().optional(),
    lowStockAlert: z.boolean().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all inventory route -> Schema
const getAllInventoryResponseSchema = getPaginatedSchema(z.array(selectInventorySchema));

// Type exports
export type SelectInventoryT = z.infer<typeof selectInventorySchema>;
export type InsertInventoryT = z.infer<typeof insertInventorySchema>;
export type UpdateInventoryT = z.infer<typeof updateInventorySchema>;
export type GetAllInventoryResponseT = z.infer<typeof getAllInventoryResponseSchema>;
