//@ts-nocheck
import { quotationItems, quotations } from "core/database/schema";
import { and, desc, eq, ilike, sql } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";

import { APIRouteHandler } from "@/types";
import type {
  CreateRoute,
  GeneratePDFRoute,
  GetOneRoute,
  GetUserQuotationsRoute,
  ListRoute,
  RemoveRoute,
  UpdateRoute,
  UpdateStatusRoute
} from "@/routes/quotation.routes";

interface QuotationItemData {
  productId: string;
  variantId?: string | null;
  quantity?: number;
  unitPrice: string;
  totalPrice: string;
  productName: string;
  productSku?: string | null;
  variantName?: string | null;
  notes?: string | null;
}

/**
 * List all Quotations with pagination
 */
export const list: APIRouteHandler<ListRoute> = async (c) => {
  const db= c.get("db");

  const {
    page = "1",
    limit = "10",
    sort = "desc",
    search,
    status,
    userId
  } = c.req.valid("query");

  // Convert to numbers and validate
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
  const offset = (pageNum - 1) * limitNum;

  // Build query conditions
  const query = db.query.quotations.findMany({
    with: {
      items: {
        with: {
          product: true,
          variant: true
        }
      },
      user: {
        columns: {
          id: true,
          name: true,
          email: true
        }
      }
    },
    limit: limitNum,
    offset,
    where: (fields, { ilike, and, eq }) => {
      const conditions = [];

      // Add search condition if search parameter is provided
      if (search) {
        conditions.push(
          ilike(fields.quotationNumber, `%${search}%`),
          ilike(fields.customerName, `%${search}%`),
          ilike(fields.customerEmail, `%${search}%`)
        );
      }

      // Add status filter
      if (status) {
        conditions.push(eq(fields.status, status));
      }

      // Add user filter
      if (userId) {
        conditions.push(eq(fields.userId, userId));
      }

      return conditions.length ? and(...conditions) : undefined;
    },
    orderBy: (fields) => {
      if (sort.toLowerCase() === "asc") {
        return [fields.createdAt];
      }
      return [desc(fields.createdAt)];
    }
  });

  const totalCountQuery = db
    .select({ count: sql<number>`count(*)` })
    .from(quotations)
    .where(
      and(
        search
          ? sql`(${ilike(quotations.quotationNumber, `%${search}%`)} OR ${ilike(quotations.customerName, `%${search}%`)} OR ${ilike(quotations.customerEmail, `%${search}%`)})`
          : undefined,
        status ? eq(quotations.status, status) : undefined,
        userId ? eq(quotations.userId, userId) : undefined
      )
    );

  const [quotationEntries, _totalCount] = await Promise.all([
    query,
    totalCountQuery
  ]);

  const totalCount = _totalCount[0]?.count || 0;
  const totalPages = Math.ceil(totalCount / limitNum);

  return c.json(
    {
      data: quotationEntries,
      meta: {
        currentPage: pageNum,
        totalPages,
        totalCount,
        limit: limitNum
      }
    },
    HttpStatusCodes.OK
  );
};

/**
 * Create quotation handler
 */
export const create: APIRouteHandler<CreateRoute> = async (c) => {
  const db= c.get("db");

  const body = c.req.valid("json");

  try {
    // Validate required fields
    const { items, ...quotationData } = body;

    // Ensure required fields are present and not null/empty
    if (!quotationData.customerName?.trim()) {
      console.error("Validation error: customerName is required");
      return c.json(
        { message: "Customer name is required" },
        HttpStatusCodes.BAD_REQUEST
      );
    }

    if (!quotationData.customerEmail?.trim()) {
      console.error("Validation error: customerEmail is required");
      return c.json(
        { message: "Customer email is required" },
        HttpStatusCodes.BAD_REQUEST
      );
    }

    if (!quotationData.title?.trim()) {
      console.error("Validation error: title is required");
      return c.json(
        { message: "Quotation title is required" },
        HttpStatusCodes.BAD_REQUEST
      );
    }

    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      console.error(
        "Validation error: items array is required and must not be empty"
      );
      return c.json(
        { message: "At least one quotation item is required" },
        HttpStatusCodes.BAD_REQUEST
      );
    }

    // Validate each item
    for (const item of items) {
      if (!item.productId?.trim()) {
        console.error("Validation error: productId is required for all items");
        return c.json(
          { message: "Product ID is required for all items" },
          HttpStatusCodes.BAD_REQUEST
        );
      }
      if (!item.productName?.trim()) {
        console.error(
          "Validation error: productName is required for all items"
        );
        return c.json(
          { message: "Product name is required for all items" },
          HttpStatusCodes.BAD_REQUEST
        );
      }
      if (!item.unitPrice || isNaN(parseFloat(item.unitPrice))) {
        console.error(
          "Validation error: valid unitPrice is required for all items"
        );
        return c.json(
          { message: "Valid unit price is required for all items" },
          HttpStatusCodes.BAD_REQUEST
        );
      }
    }

    console.log("Creating quotation with data:", {
      quotationData,
      itemsCount: items.length
    });

    // Helper function to ensure null instead of undefined or empty strings
    const sanitizeValue = (value: string | null | undefined): string | null => {
      if (value === undefined || value === "" || value === null) {
        return null;
      }
      return value;
    };

    // Helper function for address objects
    const sanitizeAddress = (
      address:
        | {
            street?: string;
            city?: string;
            state?: string;
            postalCode?: string;
            country?: string;
          }
        | null
        | undefined
    ): {
      street?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
    } | null => {
      if (!address || typeof address !== "object") {
        return null;
      }
      return address;
    };

    // Generate quotation number
    const quotationNumber = `QUO-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    console.log("Generated quotation number:", quotationNumber);

    // Create Quotation with sanitized values
    const insertData = {
      quotationNumber,
      userId: sanitizeValue(quotationData.userId),
      customerName: quotationData.customerName,
      customerEmail: quotationData.customerEmail,
      customerPhone: sanitizeValue(quotationData.customerPhone),
      customerCompany: sanitizeValue(quotationData.customerCompany),
      title: quotationData.title,
      description: sanitizeValue(quotationData.description),
      subtotal: quotationData.subtotal || "0.00",
      taxAmount: quotationData.taxAmount || "0.00",
      discountAmount: quotationData.discountAmount || "0.00",
      totalAmount: quotationData.totalAmount || "0.00",
      status: quotationData.status || "draft",
      validUntil: sanitizeValue(quotationData.validUntil),
      notes: sanitizeValue(quotationData.notes),
      terms: sanitizeValue(quotationData.terms),
      customerAddress: sanitizeAddress(quotationData.customerAddress)
    };

    const [createdQuotation] = await db
      .insert(quotations)
      .values(insertData)
      .returning();

    if (!createdQuotation) {
      throw new Error("Failed to create quotation - no data returned from database");
    }

    const quotationItemsData = items.map((item: QuotationItemData) => ({
      ...item,
      quotationId: createdQuotation.id,
      quantity: item.quantity || 1,
      totalPrice: (parseFloat(item.unitPrice) * (item.quantity || 1)).toString()
    }));

    await db.insert(quotationItems).values(quotationItemsData);

    // Calculate and update totals
    const subtotal = quotationItemsData.reduce(
      (sum: number, item: { totalPrice: string }) => sum + parseFloat(item.totalPrice),
      0
    );
    const taxAmount = subtotal * 0.1;
    const discountAmount = parseFloat(quotationData.discountAmount || "0");
    const totalAmount = subtotal + taxAmount - discountAmount;

    await db.update(quotations).set({
      subtotal: subtotal.toFixed(2),
      taxAmount: taxAmount.toFixed(2),
      totalAmount: totalAmount.toFixed(2),
      updatedAt: new Date()
    }).where(eq(quotations.id, createdQuotation.id));

    const fullQuotation = await db.query.quotations.findFirst({
      where: (fields, { eq }) => eq(fields.id, createdQuotation.id),
      with: { items: { with: { product: true, variant: true } } }
    });

    if (!fullQuotation) {
      throw new Error("Failed to fetch created quotation");
    }

    return c.json(fullQuotation, HttpStatusCodes.OK);
  } catch (err) {
    const error = err as Error;

    // Enhanced error logging
    console.error("Create quotation error details:");
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);

    // Log the full error object for debugging
    const dbError = error as Error & {
      code?: string;
      detail?: string;
      constraint?: string;
      severity?: string;
      routine?: string;
    };

    if (dbError.code) {
      console.error("Error code:", dbError.code);
    }
    if (dbError.detail) {
      console.error("Error detail:", dbError.detail);
    }
    if (dbError.constraint) {
      console.error("Database constraint:", dbError.constraint);
    }
    if (dbError.severity) {
      console.error("Error severity:", dbError.severity);
    }
    if (dbError.routine) {
      console.error("Error routine:", dbError.routine);
    }

    // Return more specific error messages based on error type
    let errorMessage = "Failed to create quotation";

    if (error.message.includes("violates not-null constraint")) {
      errorMessage = "Missing required field";
    } else if (error.message.includes("violates unique constraint")) {
      errorMessage = "Duplicate quotation number";
    } else if (error.message.includes("invalid input syntax")) {
      errorMessage = "Invalid data format";
    } else if (error.message.includes("foreign key constraint")) {
      errorMessage = "Referenced product not found";
    } else if (error.message.includes("Failed query")) {
      errorMessage = "Database query failed - check server logs for details";
    }

    return c.json(
      {
        message: errorMessage,
        details: error.message.includes("Failed query")
          ? "Check server logs for SQL details"
          : undefined
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Get one quotation by ID handler
 */
export const getOne: APIRouteHandler<GetOneRoute> = async (c) => {
  const db= c.get("db");

  const { id } = c.req.valid("param");

  // Fetch quotation with items
  const quotation = await db.query.quotations.findFirst({
    where: (fields, { eq }) => eq(fields.id, id),
    with: {
      items: {
        with: {
          product: true,
          variant: true
        }
      },
      user: {
        columns: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });

  if (!quotation) {
    return c.json(
      { message: "Quotation not found" },
      HttpStatusCodes.NOT_FOUND
    );
  }

  return c.json(quotation, HttpStatusCodes.OK);
};

/**
 * Update quotation by ID handler
 */
export const update: APIRouteHandler<UpdateRoute> = async (c) => {
  const db= c.get("db");

  const { id } = c.req.valid("param");
  const body = c.req.valid("json");

  // Check if quotation exists
  const existingQuotation = await db.query.quotations.findFirst({
    where: (fields, { eq }) => eq(fields.id, id),
    with: {
      items: true
    }
  });

  if (!existingQuotation) {
    return c.json(
      { message: "Quotation not found" },
      HttpStatusCodes.NOT_FOUND
    );
  }

  try {
    const { items, ...quotationData } = body;

    const [updatedQuotation] = await db
      .update(quotations)
      .set({ ...quotationData, updatedAt: new Date() })
      .where(eq(quotations.id, id))
      .returning();

    if (!updatedQuotation) {
      throw new Error("Failed to update quotation");
    }

    if (items !== undefined) {
      await db.delete(quotationItems).where(eq(quotationItems.quotationId, id));

      if (items.length > 0) {
        const quotationItemsData = items.map((item: QuotationItemData) => ({
          ...item,
          quotationId: id,
          quantity: item.quantity || 1,
          totalPrice: (parseFloat(item.unitPrice) * (item.quantity || 1)).toString()
        }));

        await db.insert(quotationItems).values(quotationItemsData);

        const subtotal = quotationItemsData.reduce((sum: number, item: { totalPrice: string }) => sum + parseFloat(item.totalPrice), 0);
        const taxAmount = subtotal * 0.1;
        const discountAmount = parseFloat(quotationData.discountAmount || updatedQuotation.discountAmount);
        const totalAmount = subtotal + taxAmount - discountAmount;

        await db.update(quotations).set({
          subtotal: subtotal.toFixed(2),
          taxAmount: taxAmount.toFixed(2),
          totalAmount: totalAmount.toFixed(2),
          updatedAt: new Date()
        }).where(eq(quotations.id, id));
      }
    }

    const result = await db.query.quotations.findFirst({
      where: (fields, { eq }) => eq(fields.id, id),
      with: { items: { with: { product: true, variant: true } } }
    });

    return c.json(result, HttpStatusCodes.OK);
  } catch (error) {
    console.error("Update quotation error:", error);
    return c.json(
      { message: "Failed to update quotation" },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Delete quotation by ID handler
 */
export const remove: APIRouteHandler<RemoveRoute> = async (c) => {
  const db= c.get("db");

  const { id } = c.req.valid("param");

  // Check if quotation exists
  const existingQuotation = await db.query.quotations.findFirst({
    where: (fields, { eq }) => eq(fields.id, id)
  });

  if (!existingQuotation) {
    return c.json(
      { message: "Quotation not found" },
      HttpStatusCodes.NOT_FOUND
    );
  }

  try {
    // Delete quotation (items will be deleted automatically due to cascade)
    await db.delete(quotations).where(eq(quotations.id, id));

    return c.json(
      { message: "Quotation deleted successfully" },
      HttpStatusCodes.OK
    );
  } catch (error) {
    console.error("Delete quotation error:", error);
    return c.json(
      { message: "Failed to delete quotation" },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Update quotation status handler
 */
export const updateStatus: APIRouteHandler<UpdateStatusRoute> = async (c) => {
  const db= c.get("db");

  const { id } = c.req.valid("param");
  const { status, notes } = c.req.valid("json");

  // Check if quotation exists
  const existingQuotation = await db.query.quotations.findFirst({
    where: (fields, { eq }) => eq(fields.id, id)
  });

  if (!existingQuotation) {
    return c.json(
      { message: "Quotation not found" },
      HttpStatusCodes.NOT_FOUND
    );
  }

  try {
    // Update quotation status
    await db
      .update(quotations)
      .set({
        status,
        notes: notes || existingQuotation.notes,
        updatedAt: new Date()
      })
      .where(eq(quotations.id, id));

    // Get the updated quotation with relations
    const fullQuotation = await db.query.quotations.findFirst({
      where: eq(quotations.id, id),
      with: {
        items: {
          with: {
            product: true,
            variant: true
          }
        }
      }
    });

    return c.json(fullQuotation, HttpStatusCodes.OK);
  } catch (error) {
    console.error("Update quotation status error:", error);
    return c.json(
      { message: "Failed to update quotation status" },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Generate PDF handler
 */
export const generatePDF: APIRouteHandler<GeneratePDFRoute> = async (c) => {
  const db= c.get("db");

  const { id } = c.req.valid("param");

  try {
    // Fetch quotation with full details
    const quotation = await db.query.quotations.findFirst({
      where: (fields, { eq }) => eq(fields.id, id),
      with: {
        items: {
          with: {
            product: {
              columns: {
                id: true,
                name: true,
                sku: true
              }
            },
            variant: {
              columns: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    if (!quotation) {
      return c.json(
        { message: "Quotation not found" },
        HttpStatusCodes.NOT_FOUND
      );
    }

    // Import PDF generator
    const { generateSimpleQuotationPDF } = await import(
      "../../lib/pdf-generator"
    );

    // Generate PDF buffer
    const pdfBuffer = generateSimpleQuotationPDF(
      quotation as Parameters<typeof generateSimpleQuotationPDF>[0]
    );

    // Set headers for PDF download
    c.header("Content-Type", "application/pdf");
    c.header(
      "Content-Disposition",
      `attachment; filename="quotation-${quotation.quotationNumber}.pdf"`
    );
    c.header("Content-Length", pdfBuffer.length.toString());

    return c.body(pdfBuffer);
  } catch (error) {
    console.error("Generate PDF error:", error);
    return c.json(
      { message: "Failed to generate PDF" },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Get user's quotations handler
 */
export const getUserQuotations: APIRouteHandler<GetUserQuotationsRoute> = async (c) => {
  const db= c.get("db");

  const user = c.get("user");

  if (!user) {
    return c.json(
      { message: "User must be authenticated" },
      HttpStatusCodes.UNAUTHORIZED
    );
  }

  const {
    page = "1",
    limit = "10",
    sort = "desc",
    search,
    status
  } = c.req.valid("query");

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
  const offset = (pageNum - 1) * limitNum;

  // Build query conditions
  const query = db.query.quotations.findMany({
    where: (fields, { eq, and, ilike }) => {
      const conditions = [eq(fields.userId, user.id)];

      if (search) {
        conditions.push(ilike(fields.quotationNumber, `%${search}%`));
      }

      if (status) {
        conditions.push(eq(fields.status, status));
      }

      return and(...conditions);
    },
    with: {
      items: {
        with: {
          product: true,
          variant: true
        }
      }
    },
    limit: limitNum,
    offset,
    orderBy: (fields) => {
      if (sort.toLowerCase() === "asc") {
        return [fields.createdAt];
      }
      return [desc(fields.createdAt)];
    }
  });

  const totalCountQuery = db
    .select({ count: sql<number>`count(*)` })
    .from(quotations)
    .where(
      and(
        eq(quotations.userId, user.id),
        search ? ilike(quotations.quotationNumber, `%${search}%`) : undefined,
        status ? eq(quotations.status, status) : undefined
      )
    );

  const [quotationEntries, _totalCount] = await Promise.all([
    query,
    totalCountQuery
  ]);

  const totalCount = _totalCount[0]?.count || 0;
  const totalPages = Math.ceil(totalCount / limitNum);

  return c.json(
    {
      data: quotationEntries,
      meta: {
        currentPage: pageNum,
        totalPages,
        totalCount,
        limit: limitNum
      }
    },
    HttpStatusCodes.OK
  );
};
