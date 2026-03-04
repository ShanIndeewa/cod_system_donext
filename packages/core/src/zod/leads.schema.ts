import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for leads fetched from DB)
export const selectLeadSchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  source: z.string(), // meta, whatsapp, call
  fullName: z.string(),
  phone: z.string(),
  address: z.string().nullable(),
  region: z.string().nullable(),
  status: z.string(), // new, no_answer, callback, confirmed, lost
  assignedTo: z.string().nullable(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new leads)
export const insertLeadSchema = z.object({
  source: z.enum(["meta", "whatsapp", "call"], {
    message: "Source must be meta, whatsapp, or call"
  }),
  fullName: z.string().min(1, "Full name is required").max(255, "Full name too long"),
  phone: z.string().min(1, "Phone is required"),
  address: z.string().optional(),
  region: z.string().optional(),
  status: z.enum(["new", "no_answer", "callback", "confirmed", "lost"], {
    message: "Invalid status"
  }),
  assignedTo: z.string().optional(),
});

// Update schema (for updating existing leads)
export const updateLeadSchema = z
  .object({
    source: z.enum(["meta", "whatsapp", "call"]).optional(),
    fullName: z.string().min(1, "Full name is required").max(255, "Full name too long").optional(),
    phone: z.string().min(1, "Phone is required").optional(),
    address: z.string().optional(),
    region: z.string().optional(),
    status: z.enum(["new", "no_answer", "callback", "confirmed", "lost"]).optional(),
    assignedTo: z.string().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all leads route -> Schema
const getAllLeadsResponseSchema = getPaginatedSchema(z.array(selectLeadSchema));

// Type exports
export type SelectLeadT = z.infer<typeof selectLeadSchema>;
export type InsertLeadT = z.infer<typeof insertLeadSchema>;
export type UpdateLeadT = z.infer<typeof updateLeadSchema>;
export type GetAllLeadsResponseT = z.infer<typeof getAllLeadsResponseSchema>;
