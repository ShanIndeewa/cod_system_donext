import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for orders fetched from DB)
export const selectOrderSchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  orderNumber: z.string().nullable(),
  customerId: z.string().nullable(),
  status: z.string(), // confirmed, packing, dispatched, delivered, returned
  totalAmount: z.string(),
  paymentType: z.string().nullable(),
  createdBy: z.string().nullable(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new orders)
export const insertOrderSchema = z.object({
  orderNumber: z.string().optional(),
  customerId: z.string().optional(),
  status: z.enum(["confirmed", "packing", "dispatched", "delivered", "returned"], {
    message: "Invalid order status"
  }),
  totalAmount: z.string().min(1, "Total amount is required"),
  paymentType: z.string().default("COD"),
  createdBy: z.string().optional(),
});

// Update schema (for updating existing orders)
export const updateOrderSchema = z
  .object({
    orderNumber: z.string().optional(),
    customerId: z.string().optional(),
    status: z.enum(["confirmed", "packing", "dispatched", "delivered", "returned"]).optional(),
    totalAmount: z.string().optional(),
    paymentType: z.string().optional(),
    createdBy: z.string().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all orders route -> Schema
const getAllOrdersResponseSchema = getPaginatedSchema(z.array(selectOrderSchema));

// Type exports
export type SelectOrderT = z.infer<typeof selectOrderSchema>;
export type InsertOrderT = z.infer<typeof insertOrderSchema>;
export type UpdateOrderT = z.infer<typeof updateOrderSchema>;
export type GetAllOrdersResponseT = z.infer<typeof getAllOrdersResponseSchema>;
