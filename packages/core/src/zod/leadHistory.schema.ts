import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for lead history fetched from DB)
export const selectLeadHistorySchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  leadId: z.string().nullable(),
  oldStatus: z.string().nullable(),
  newStatus: z.string().nullable(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new lead history)
export const insertLeadHistorySchema = z.object({
  leadId: z.string().optional(),
  oldStatus: z.string().optional(),
  newStatus: z.string().optional(),
});

// Update schema (for updating existing lead history)
export const updateLeadHistorySchema = z
  .object({
    leadId: z.string().optional(),
    oldStatus: z.string().optional(),
    newStatus: z.string().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all lead history route -> Schema
const getAllLeadHistoryResponseSchema = getPaginatedSchema(z.array(selectLeadHistorySchema));

// Type exports
export type SelectLeadHistoryT = z.infer<typeof selectLeadHistorySchema>;
export type InsertLeadHistoryT = z.infer<typeof insertLeadHistorySchema>;
export type UpdateLeadHistoryT = z.infer<typeof updateLeadHistorySchema>;
export type GetAllLeadHistoryResponseT = z.infer<typeof getAllLeadHistoryResponseSchema>;
