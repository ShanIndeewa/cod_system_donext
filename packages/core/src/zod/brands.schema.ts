import { z } from "zod";

export const brandSchema = z.object({
    id:z.string(),
    name:z.string(),
    slug:z.string(),
    description:z.string(),
    imageUrl:z.string(),
    isActive:z.boolean(),
    createdAt:z.date()

});
export type Brand = z.infer<typeof brandSchema>;


export const insertBrandSchema = z.object({
    name: z.string(),
    slug: z.string(),
    description: z.string(),
    imageUrl: z.string(),
    isActive: z.boolean().default(true)
})
export type InsertBrand = z.infer<typeof insertBrandSchema>;


export const updateBrandSchema = z.object({
    name: z.string(),
    slug: z.string(),
    description: z.string(),
    imageUrl: z.string(),
    isActive: z.boolean()}).partial();
export type UpdateBrand = z.infer<typeof updateBrandSchema>;


export const brandWithProductsSchema = brandSchema.extend({
  products: z.array(z.any())
});
export type BrandWithProducts = z.infer<typeof brandWithProductsSchema>;

