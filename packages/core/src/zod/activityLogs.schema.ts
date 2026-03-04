import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for activity logs fetched from DB)
export const selectActivityLogSchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  entity: z.string().nullable(), // lead, order, inventory
  entityId: z.string().nullable(),
  action: z.string().nullable(),
  performedBy: z.string().nullable(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new activity logs)
export const insertActivityLogSchema = z.object({
  entity: z.string().optional(),
  entityId: z.string().optional(),
  action: z.string().optional(),
  performedBy: z.string().optional(),
});

// Update schema (for updating existing activity logs)
export const updateActivityLogSchema = z
  .object({
    entity: z.string().optional(),
    entityId: z.string().optional(),
    action: z.string().optional(),
    performedBy: z.string().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all activity logs route -> Schema
const getAllActivityLogsResponseSchema = getPaginatedSchema(z.array(selectActivityLogSchema));

// Type exports
export type SelectActivityLogT = z.infer<typeof selectActivityLogSchema>;
export type InsertActivityLogT = z.infer<typeof insertActivityLogSchema>;
export type UpdateActivityLogT = z.infer<typeof updateActivityLogSchema>;
export type GetAllActivityLogsResponseT = z.infer<typeof getAllActivityLogsResponseSchema>;
