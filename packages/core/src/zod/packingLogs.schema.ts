import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for packing logs fetched from DB)
export const selectPackingLogSchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  orderId: z.string().nullable(),
  stageId: z.string().nullable(),
  checkedBy: z.string().nullable(),
  checkedAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new packing logs)
export const insertPackingLogSchema = z.object({
  orderId: z.string().optional(),
  stageId: z.string().optional(),
  checkedBy: z.string().optional(),
  checkedAt: z.date().optional(),
});

// Update schema (for updating existing packing logs)
export const updatePackingLogSchema = z
  .object({
    orderId: z.string().optional(),
    stageId: z.string().optional(),
    checkedBy: z.string().optional(),
    checkedAt: z.date().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all packing logs route -> Schema
const getAllPackingLogsResponseSchema = getPaginatedSchema(z.array(selectPackingLogSchema));

// Type exports
export type SelectPackingLogT = z.infer<typeof selectPackingLogSchema>;
export type InsertPackingLogT = z.infer<typeof insertPackingLogSchema>;
export type UpdatePackingLogT = z.infer<typeof updatePackingLogSchema>;
export type GetAllPackingLogsResponseT = z.infer<typeof getAllPackingLogsResponseSchema>;
