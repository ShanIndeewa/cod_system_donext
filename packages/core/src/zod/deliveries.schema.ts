import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for deliveries fetched from DB)
export const selectDeliverySchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  orderId: z.string().nullable(),
  courierId: z.string().nullable(),
  waybillNumber: z.string().nullable(),
  status: z.string().nullable(), // dispatched, delivered, failed, returned
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new deliveries)
export const insertDeliverySchema = z.object({
  orderId: z.string().optional(),
  courierId: z.string().optional(),
  waybillNumber: z.string().optional(),
  status: z.enum(["dispatched", "delivered", "failed", "returned"]).optional(),
});

// Update schema (for updating existing deliveries)
export const updateDeliverySchema = z
  .object({
    orderId: z.string().optional(),
    courierId: z.string().optional(),
    waybillNumber: z.string().optional(),
    status: z.enum(["dispatched", "delivered", "failed", "returned"]).optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all deliveries route -> Schema
const getAllDeliveriesResponseSchema = getPaginatedSchema(z.array(selectDeliverySchema));

// Type exports
export type SelectDeliveryT = z.infer<typeof selectDeliverySchema>;
export type InsertDeliveryT = z.infer<typeof insertDeliverySchema>;
export type UpdateDeliveryT = z.infer<typeof updateDeliverySchema>;
export type GetAllDeliveriesResponseT = z.infer<typeof getAllDeliveriesResponseSchema>;
