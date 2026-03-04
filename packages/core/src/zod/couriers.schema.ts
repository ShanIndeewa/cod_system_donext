import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for couriers fetched from DB)
export const selectCourierSchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  name: z.string(),
  serviceCharge: z.string().nullable(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new couriers)
export const insertCourierSchema = z.object({
  name: z.string().min(1, "Courier name is required").max(255, "Courier name too long"),
  serviceCharge: z.string().optional(),
});

// Update schema (for updating existing couriers)
export const updateCourierSchema = z
  .object({
    name: z.string().min(1, "Courier name is required").max(255, "Courier name too long").optional(),
    serviceCharge: z.string().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all couriers route -> Schema
const getAllCouriersResponseSchema = getPaginatedSchema(z.array(selectCourierSchema));

// Type exports
export type SelectCourierT = z.infer<typeof selectCourierSchema>;
export type InsertCourierT = z.infer<typeof insertCourierSchema>;
export type UpdateCourierT = z.infer<typeof updateCourierSchema>;
export type GetAllCouriersResponseT = z.infer<typeof getAllCouriersResponseSchema>;
