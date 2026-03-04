import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for warehouses fetched from DB)
export const selectWarehouseSchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  name: z.string(),
  location: z.string().nullable(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new warehouses)
export const insertWarehouseSchema = z.object({
  name: z.string().min(1, "Warehouse name is required").max(255, "Warehouse name too long"),
  location: z.string().optional(),
});

// Update schema (for updating existing warehouses)
export const updateWarehouseSchema = z
  .object({
    name: z.string().min(1, "Warehouse name is required").max(255, "Warehouse name too long").optional(),
    location: z.string().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all warehouses route -> Schema
const getAllWarehousesResponseSchema = getPaginatedSchema(z.array(selectWarehouseSchema));

// Type exports
export type SelectWarehouseT = z.infer<typeof selectWarehouseSchema>;
export type InsertWarehouseT = z.infer<typeof insertWarehouseSchema>;
export type UpdateWarehouseT = z.infer<typeof updateWarehouseSchema>;
export type GetAllWarehousesResponseT = z.infer<typeof getAllWarehousesResponseSchema>;
