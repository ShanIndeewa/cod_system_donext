import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for packing stages fetched from DB)
export const selectPackingStageSchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  name: z.string(),
  position: z.string(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new packing stages)
export const insertPackingStageSchema = z.object({
  name: z.string().min(1, "Name is required").max(255, "Name too long"),
  position: z.string().min(1, "Position is required"),
});

// Update schema (for updating existing packing stages)
export const updatePackingStageSchema = z
  .object({
    name: z.string().min(1, "Name is required").max(255, "Name too long").optional(),
    position: z.string().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all packing stages route -> Schema
const getAllPackingStagesResponseSchema = getPaginatedSchema(z.array(selectPackingStageSchema));

// Type exports
export type SelectPackingStageT = z.infer<typeof selectPackingStageSchema>;
export type InsertPackingStageT = z.infer<typeof insertPackingStageSchema>;
export type UpdatePackingStageT = z.infer<typeof updatePackingStageSchema>;
export type GetAllPackingStagesResponseT = z.infer<typeof getAllPackingStagesResponseSchema>;
