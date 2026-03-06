import { z } from "zod";

// ------- Product Images ZOD Schemas ----------
export const productImageSchema = z.object({
  id: z.string(),
  productId:z.string(),
  imageUrl: z.string(),
  altText: z.string(),
  sortOrder:z.number(),
  isThumbnail: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export type ProductImage = z.infer<typeof productImageSchema>;



export const insertProductImageSchema = productImageSchema.omit({
  id: true,
  productId: true,
  createdAt: true,
  updatedAt: true
}).extend({
  altText: z.string().optional().default("")
});

export type InsertProductImage = z.infer<typeof insertProductImageSchema>;




// ------- Product Variants ZOD Schemas ----------
export const productVariantsSchema = z.object({
      id: z.string(),
      productId:z.string(),
      name:z.string(),
      sku:z.string(),
      stockQuantity: z.number(),
      price: z.number(),
      comparePrice: z.number(),
      attributes:z.string(),
      isActive: z.boolean(),
      createdAt: z.date(),
      updatedAt: z.date(),
});

export type ProductVariant = z.infer<typeof productVariantsSchema>;




export const insertProductVariantSchema =productVariantsSchema.omit({
  id: true,
  createdAt: true,
  productId: true,
  updatedAt: true
});

export type InsertProductVariant = z.infer<typeof insertProductVariantSchema>;





// ------- Product Entity ZOD Schemas ----------
export const productSchema = z.object({
  id: z.string(),
      name: z.string(),
      slug:z.string(),
      description: z.string(),
      shortDescription: z.string(),
      price: z.number(),
      sku:z.string(),
      reservedQuantity: z.number(),
      stockQuantity: z.number(),
      minStockLevel:  z.number(),
      weight:  z.number(),
      dimensions: z.string(),
      categoryId:z.string(),
      brandId: z.string(),
      isActive:z.boolean(),
      isFeatured: z.boolean(),
      requiresShipping: z.boolean(),
      metaTitle: z.string(),
      metaDescription:  z.string(),
      tags: z.string(),
      createdAt: z.date(),
      updatedAt: z.date(),
  
})

export type Product = z.infer<typeof productSchema>;




export const insertProductSchema = z.object({
  name: z.string(),
  slug: z.string(),
  description: z.string().optional().default(""),
  shortDescription: z.string().optional().default(""),
  price: z.coerce.number().default(0),
  sku: z.string(),
  reservedQuantity: z.coerce.number().optional().default(0),
  stockQuantity: z.coerce.number().default(0),
  minStockLevel: z.coerce.number().optional().default(0),
  weight: z.coerce.number().optional().default(0),
  dimensions: z.string().optional().default(""),
  categoryId: z.string(),
  brandId: z.string(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  requiresShipping: z.boolean().default(false),
  metaTitle: z.string().optional().default(""),
  metaDescription: z.string().optional().default(""),
  tags: z.string().optional().default(""),
  images: z.array(insertProductImageSchema).default([]),
  variants: z.array(insertProductVariantSchema).default([]),
});

export type InsertProduct = z.infer<typeof insertProductSchema>;




export const updateProductSchema = z.object({
  name: z.string().optional(),
  slug: z.string().optional(),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  price: z.number().optional(),
  sku: z.string().optional(),
  reservedQuantity: z.number().optional(),
  stockQuantity: z.number().optional(),
  minStockLevel: z.number().optional(),
  weight: z.number().optional(),
  dimensions: z.string().optional(),
  categoryId: z.string().optional(),
  brandId: z.string().optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  requiresShipping: z.boolean().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  tags: z.string().optional(),
  images: z.array(insertProductImageSchema).optional(),
  variants: z.array(insertProductVariantSchema).optional(),
});

export type UpdateProduct = z.infer<typeof updateProductSchema>;




// Stock adjustment schema
export const stockAdjustmentSchema = z.object({
  adjustmentType: z.enum(["increase", "decrease"]),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  reason: z.string().optional()
});

export type StockAdjustment = z.infer<typeof stockAdjustmentSchema>;
