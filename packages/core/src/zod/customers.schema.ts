import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for customers fetched from DB)
export const selectCustomerSchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  fullName: z.string(),
  phone: z.string(),
  address: z.string().nullable(),
  category: z.string(), // golden, normal, blacklisted
  codRiskScore: z.string().nullable(), // low, medium, high
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new customers)
export const insertCustomerSchema = z.object({
  fullName: z.string().min(1, "Full name is required").max(255, "Full name too long"),
  phone: z.string().min(1, "Phone is required"),
  address: z.string().optional(),
  category: z.enum(["golden", "normal", "blacklisted"], {
    message: "Category must be golden, normal, or blacklisted"
  }),
  codRiskScore: z.enum(["low", "medium", "high"]).optional(),
});

// Update schema (for updating existing customers)
export const updateCustomerSchema = z
  .object({
    fullName: z.string().min(1, "Full name is required").max(255, "Full name too long").optional(),
    phone: z.string().min(1, "Phone is required").optional(),
    address: z.string().optional(),
    category: z.enum(["golden", "normal", "blacklisted"]).optional(),
    codRiskScore: z.enum(["low", "medium", "high"]).optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all customers route -> Schema
const getAllCustomersResponseSchema = getPaginatedSchema(z.array(selectCustomerSchema));

// Type exports
export type SelectCustomerT = z.infer<typeof selectCustomerSchema>;
export type InsertCustomerT = z.infer<typeof insertCustomerSchema>;
export type UpdateCustomerT = z.infer<typeof updateCustomerSchema>;
export type GetAllCustomersResponseT = z.infer<typeof getAllCustomersResponseSchema>;
