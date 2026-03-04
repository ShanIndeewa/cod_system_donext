import { z } from "zod";
import { getPaginatedSchema } from "./helpers";

// Select schema (for products fetched from DB)
export const selectProductSchema = z.object({
  id: z.string(),
  organizationId: z.string().nullable(),
  userId: z.string(),
  name: z.string(),
  sku: z.string().nullable(),
  category: z.string().nullable(),
  brand: z.string().nullable(),
  active: z.boolean().nullable(),
  updatedAt: z.date().nullable(),
  createdAt: z.date().nullable(),
});

// Insert schema (for creating new products)
export const insertProductSchema = z.object({
  name: z.string().min(1, "Product name is required").max(255, "Product name too long"),
  sku: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  active: z.boolean().default(true),
});

// Update schema (for updating existing products)
export const updateProductSchema = z
  .object({
    name: z.string().min(1, "Product name is required").max(255, "Product name too long").optional(),
    sku: z.string().optional(),
    category: z.string().optional(),
    brand: z.string().optional(),
    active: z.boolean().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

// Get all products route -> Schema
const getAllProductsResponseSchema = getPaginatedSchema(z.array(selectProductSchema));

// Type exports
export type SelectProductT = z.infer<typeof selectProductSchema>;
export type InsertProductT = z.infer<typeof insertProductSchema>;
export type UpdateProductT = z.infer<typeof updateProductSchema>;
export type GetAllProductsResponseT = z.infer<typeof getAllProductsResponseSchema>;
