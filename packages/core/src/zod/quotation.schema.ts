import { z } from "zod";

// ------- Quotation Items ZOD Schemas ----------
export const quotationItemSchema = z.object({
    id: z.string(),
    quotationId:z.string(),
    productId:z.string(),
    variantId: z.string(),
    quantity:z.number(),
    unitPrice: z.number(),
    totalPrice: z.number(),
    productName: z.string(),
    productSku: z.string(),
    variantName: z.string(),
    notes:z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
})
export type QuotationItem = z.infer<typeof quotationItemSchema>;



export const insertQuotationItemSchema = quotationItemSchema.omit({
  id: true,
  quotationId: true,
  createdAt: true,
  updatedAt: true
});

export type InsertQuotationItem = z.infer<typeof insertQuotationItemSchema>;




// ------- Quotation Entity ZOD Schemas ----------
export const quotationSchema = z.object({
      id: z.string(),
      quotationNumber: z.string(),
      userId: z.string(),
      customerName: z.string(),
      customerEmail: z.string(),
      customerPhone: z.string(),
      customerCompany: z.string(),
      title: z.string(),
      description: z.string(),
      subtotal: z.number(),
      taxAmount: z.number(),
      discountAmount: z.number(),
      totalAmount: z.number(),
      status: z.string(),
      validUntil: z.string(),
      notes: z.string(),
      terms:z.string(),
      customerAddress: z.string(),
      createdAt:z.date(),
      updatedAt:z.date(),
})
export type Quotation = z.infer<typeof quotationSchema>;




export const insertQuotationSchema = z.object({
  userId: z.string(),
  customerName: z.string(),
  customerEmail: z.string(),
  customerPhone: z.string(),
  customerCompany: z.string(),
  title: z.string(),
  description: z.string(),
  subtotal: z.number(),
  taxAmount: z.number(),
  discountAmount: z.number(),
  totalAmount: z.number(),
  status: z.string(),
  validUntil: z.string(),
  notes: z.string(),
  terms: z.string(),
  customerAddress: z.string(),
  items: z.array(insertQuotationItemSchema),
});
export type InsertQuotation = z.infer<typeof insertQuotationSchema>;




export const updateQuotationSchema = z.object({
  userId: z.string().optional(),
  customerName: z.string().optional(),
  customerEmail: z.string().optional(),
  customerPhone: z.string().optional(),
  customerCompany: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  subtotal: z.number().optional(),
  taxAmount: z.number().optional(),
  discountAmount: z.number().optional(),
  totalAmount: z.number().optional(),
  status: z.string().optional(),
  validUntil: z.string().optional(),
  notes: z.string().optional(),
  terms: z.string().optional(),
  customerAddress: z.string().optional(),
  items: z.array(insertQuotationItemSchema).optional(),
});
export type UpdateQuotation = z.infer<typeof updateQuotationSchema>;





// Quotation status update schema
export const quotationStatusSchema = z.object({
  status: z.enum(["draft", "pending", "approved", "rejected", "expired"]),
  notes: z.string().optional()
});
export type QuotationStatusUpdate = z.infer<typeof quotationStatusSchema>;





// Quotation customer info schema for non-authenticated users
export const quotationCustomerSchema = z.object({
  customerName: z.string().min(1, "Customer name is required"),
  customerEmail: z.string().email("Valid email is required"),
  customerPhone: z.string().optional(),
  customerCompany: z.string().optional(),
  customerAddress: z
    .object({
      street: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      postalCode: z.string().optional(),
      country: z.string().optional()
    })
    .optional()
});
export type QuotationCustomer = z.infer<typeof quotationCustomerSchema>;
