import { z } from "zod";
import { productSchema, productVariantsSchema } from "./product.schema";

// Cart Schema
export const cartSchema = z.object({
  id:z.string(),
  userId: z.string(),
  createdAt:z.string(),
  updatedAt:z.string(),
})

export type Cart = z.infer<typeof cartSchema>;



// Cart Item with product and variant Schema
export const cartItemSchema = z.object({
    id: z.string(),
    cartId: z.string(),
    productId: z.string(),
    variantId: z.string(),
    quantity:  z.number(),
    unitPrice: z.number(),
    totalPrice: z.number(),
    createdAt:z.string(),
    updatedAt:z.string(), 
}).extend({
  product: productSchema,
  variant: productVariantsSchema.nullable()
});

export type CartItem = z.infer<typeof cartItemSchema>;




// Cart with Cart Items Schema
export const cartWithItemsSchema = cartSchema.extend({
  items: z.array(cartItemSchema)
});

export type CartWithItems = z.infer<typeof cartWithItemsSchema>;




// Create Cart Schema
export const createCartSchema = cartSchema.omit({
  id: true,
  updatedAt: true,
  createdAt: true
});

export type CreateCartT = z.infer<typeof createCartSchema>;




// Add Cart Item Schema
export const addCartItemSchema = z.object({
    id: z.string(),
    cartId: z.string(),
    productId: z.string(),
    variantId: z.string(),
    quantity:  z.number(),
    unitPrice: z.number(),
    totalPrice: z.number(),
    createdAt:z.string(),
    updatedAt:z.string(),
}).omit({
  id: true,
  cartId: true,
  createdAt: true,
  updatedAt: true
});

export type AddCartItemT = z.infer<typeof addCartItemSchema>;




// Update Cart Item Schema
export const updateCartItemSchema = cartItemSchema.omit({
    id: true,
    cartId: true,
    productId: true,
    variantId: true,
    totalPrice: true,
    unitPrice: true,
    createdAt: true,
    updatedAt: true
  })
  .partial();

export type UpdateCartItemT = z.infer<typeof updateCartItemSchema>;
