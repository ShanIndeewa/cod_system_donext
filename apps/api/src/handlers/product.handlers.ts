//@ts-nocheck
import { desc, eq, ilike, sql } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";
import * as HttpStatusPhrases from "stoker/http-status-phrases";

import { APIRouteHandler } from "@/types";

import {
  productImages,
  products,
  productVariants
} from "core/database/schema";

import type {
  CreateRoute,
  GetOneRoute,
  ListRoute,
  RemoveRoute,
  UpdateRoute,
  UpdateStockRoute,
  UpdateVariantStockRoute
} from "@/routes/product.routes";

/**
 * List all Products with paginations
 */
export const list: APIRouteHandler<ListRoute> = async (c) => {
  const db= c.get("db");

  const {
    page = "1",
    limit = "10",
    sort = "asc",
    search
  } = c.req.valid("query");

  // Convert to numbers and validate
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit))); // Cap at 100 items
  const offset = (pageNum - 1) * limitNum;

  // Build query conditions
  const query = db.query.products.findMany({
    with: { images: true, variants: true, brand: true, category: true },
    limit: limitNum,
    offset,
    where: (fields, { ilike, and }) => {
      const conditions = [];

      // Add search condition if search parameter is provided
      if (search) {
        conditions.push(ilike(fields.name, `%${search}%`));
      }

      return conditions.length ? and(...conditions) : undefined;
    },
    orderBy: (fields) => {
      if (sort.toLowerCase() === "asc") {
        return fields.createdAt;
      }

      return desc(fields.createdAt);
    }
  });

  const totalCountQuery = db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(search ? ilike(products.name, `%${search}%`) : undefined);

  const [productsEntries, _totalCount] = await Promise.all([
    query,
    totalCountQuery
  ]);

  const totalCount = _totalCount[0]?.count || 0;

  // Calculate pagination metadata
  const totalPages = Math.ceil(totalCount / limitNum);

  return c.json(
    {
      data: productsEntries,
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
 * Create product handler
 */
// @ts-ignore
export const create: APIRouteHandler<CreateRoute> = async (c) => {
  const db= c.get("db");

  // Validate Authentication
  const session = c.get("session");

  if (!session) {
    return c.json(
      {
        message: HttpStatusPhrases.UNAUTHORIZED
      },
      HttpStatusCodes.UNAUTHORIZED
    );
  }

  // Handle Product Category Creation
  const body = c.req.valid("json");

  /**
   * Sequential inserts (neon-http driver does not support transactions).
   * Manually clean up on failure.
   */
  const { images, variants, ...productData } = body;

  // Step 1: Create product
  const [createdProduct] = await db
    .insert(products)
    .values(productData)
    .returning();

  if (!createdProduct) {
    return c.json(
      { message: "Product creation failed" },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }

  try {
    // Step 2: Insert images
    if (images && images.length > 0) {
      await db.insert(productImages).values(
        images.map((image) => ({
          ...image,
          productId: createdProduct.id
        }))
      );
    }

    // Step 3: Insert variants
    if (variants && variants.length > 0) {
      await db.insert(productVariants).values(
        variants.map((variant) => ({
          ...variant,
          productId: createdProduct.id
        }))
      );
    }
  } catch (err) {
    // Best-effort cleanup: delete the product if images/variants failed
    await db.delete(products).where(eq(products.id, createdProduct.id)).catch(() => {});
    throw err;
  }

  // Step 4: Fetch full product with relations
  const result = await db.query.products.findFirst({
    where: (fields, { eq }) => eq(fields.id, createdProduct.id),
    with: {
      images: true,
      variants: true
    }
  });

  return c.json(result, HttpStatusCodes.OK);
};

/**
 * Get one product by ID handler
 */
export const getOne: APIRouteHandler<GetOneRoute> = async (c) => {
  const db= c.get("db");

  const { id } = c.req.valid("param");

  // Fetch product with images and variants
  const product = await db.query.products.findFirst({
    where: (fields, { eq }) => eq(fields.id, id),
    with: {
      images: true,
      variants: true
    }
  });

  if (!product) {
    return c.json({ message: "Product not found" }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(product, HttpStatusCodes.OK);
};


/**
 * Update product by ID handler
 */
export const update: APIRouteHandler<UpdateRoute> = async (c) => {
  const db= c.get("db");

  const { id } = c.req.valid("param");
  const body = c.req.valid("json");

  console.log("API: Updating product with ID:", id);
  console.log("API: Request body:", JSON.stringify(body, null, 2));
  console.log("API: BrandId in request:", body.brandId);

  // Validate Authentication
  const session = c.get("session");

  if (!session) {
    return c.json(
      {
        message: HttpStatusPhrases.UNAUTHORIZED
      },
      HttpStatusCodes.UNAUTHORIZED
    );
  }

  // Check if product exists
  const existingProduct = await db.query.products.findFirst({
    where: (fields, { eq }) => eq(fields.id, id),
    with: {
      images: true,
      variants: true
    }
  });

  if (!existingProduct) {
    return c.json({ message: "Product not found" }, HttpStatusCodes.NOT_FOUND);
  }

  /**
   * Sequential updates (neon-http driver does not support transactions).
   */
  const { images, variants, ...productData } = body;

  console.log("API: Product data to update (excluding images/variants):", JSON.stringify(productData, null, 2));
  console.log("API: BrandId in productData:", productData.brandId);

  // Step 1: Update basic product data
  const [updatedProduct] = await db
    .update(products)
    .set({ ...productData, updatedAt: new Date() })
    .where(eq(products.id, id))
    .returning();

  console.log("API: Updated product result:", JSON.stringify(updatedProduct, null, 2));
  console.log("API: BrandId in updated result:", updatedProduct?.brandId);

  if (!updatedProduct) {
    return c.json(
      { message: "Product update failed" },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }

  // Step 2: Handle images update if provided
  if (images !== undefined) {
    await db.delete(productImages).where(eq(productImages.productId, id));
    if (images.length > 0) {
      await db.insert(productImages).values(
        images.map((image) => ({ ...image, productId: id }))
      );
    }
  }

  // Step 3: Handle variants update if provided
  if (variants !== undefined) {
    await db.delete(productVariants).where(eq(productVariants.productId, id));
    if (variants.length > 0) {
      await db.insert(productVariants).values(
        variants.map((variant) => ({ ...variant, productId: id }))
      );
    }
  }

  // Step 4: Fetch full updated product
  const result = await db.query.products.findFirst({
    where: (fields, { eq }) => eq(fields.id, id),
    with: { images: true, variants: true }
  });

  if (!result) {
    return c.json(
      { message: "Product update failed" },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }

  return c.json(result, HttpStatusCodes.OK);
};

/**
 * Delete product by ID handler
 */
export const remove: APIRouteHandler<RemoveRoute> = async (c) => {
  const db= c.get("db");

  const { id } = c.req.valid("param");

  // Validate Authentication
  const session = c.get("session");

  if (!session) {
    return c.json(
      {
        message: HttpStatusPhrases.UNAUTHORIZED
      },
      HttpStatusCodes.UNAUTHORIZED
    );
  }

  // Check if product exists
  const existingProduct = await db.query.products.findFirst({
    where: (fields, { eq }) => eq(fields.id, id)
  });

  if (!existingProduct) {
    return c.json({ message: "Product not found" }, HttpStatusCodes.NOT_FOUND);
  }

  // Sequential deletes (neon-http does not support transactions)
  await db.delete(productImages).where(eq(productImages.productId, id));
  await db.delete(productVariants).where(eq(productVariants.productId, id));
  await db.delete(products).where(eq(products.id, id));

  return c.json(
    { message: "Product deleted successfully" },
    HttpStatusCodes.OK
  );
};

/**
 * Update product stock handler
 */
export const updateStock: APIRouteHandler<UpdateStockRoute> = async (c) => {
  const db= c.get("db");

  const user = c.get("user");
  const { id } = c.req.valid("param");
  const { adjustmentType, quantity } = c.req.valid("json");

  if (!user) {
    return c.json(
      { message: "User must be authenticated" },
      HttpStatusCodes.UNAUTHORIZED
    );
  }

  if (user.role !== "admin") {
    return c.json(
      { message: "Only admins can update stock" },
      HttpStatusCodes.FORBIDDEN
    );
  }

  try {
    // First, get the current product
    const product = await db.query.products.findFirst({
      where: eq(products.id, id)
    });

    if (!product) {
      return c.json(
        { message: "Product not found" },
        HttpStatusCodes.NOT_FOUND
      );
    }

    const currentStock = product.stockQuantity || 0;
    let newStock: number;

    if (adjustmentType === "increase") {
      newStock = currentStock + quantity;
    } else {
      newStock = Math.max(0, currentStock - quantity);
    }

    // Update the product stock
    const [updatedProduct] = await db
      .update(products)
      .set({
        stockQuantity: newStock,
        updatedAt: new Date()
      })
      .where(eq(products.id, id))
      .returning();

    if (!updatedProduct) {
      return c.json({ message: "Failed to update product stock" }, 500);
    }

    // Get the updated product with relations
    const fullProduct = await db.query.products.findFirst({
      where: eq(products.id, id),
      with: { images: true, variants: true }
    });

    return c.json(fullProduct, HttpStatusCodes.OK);
  } catch (error) {
    console.error("Error updating product stock:", error);
    return c.json({ message: "Internal server error" }, 500);
  }
};

/**
 * Update variant stock handler
 */
export const updateVariantStock: APIRouteHandler<UpdateVariantStockRoute> = async (c) => {
  const db= c.get("db");

  const user = c.get("user");
  const { id } = c.req.valid("param");
  const { adjustmentType, quantity } = c.req.valid("json");

  if (!user) {
    return c.json(
      { message: "User must be authenticated" },
      HttpStatusCodes.UNAUTHORIZED
    );
  }

  if (user.role !== "admin") {
    return c.json(
      { message: "Only admins can update stock" },
      HttpStatusCodes.FORBIDDEN
    );
  }

  try {
    // First, get the current variant
    const variant = await db.query.productVariants.findFirst({
      where: eq(productVariants.id, id)
    });

    if (!variant) {
      return c.json(
        { message: "Variant not found" },
        HttpStatusCodes.NOT_FOUND
      );
    }

    const currentStock = variant.stockQuantity || 0;
    let newStock: number;

    if (adjustmentType === "increase") {
      newStock = currentStock + quantity;
    } else {
      newStock = Math.max(0, currentStock - quantity);
    }

    // Update the variant stock
    const [updatedVariant] = await db
      .update(productVariants)
      .set({
        stockQuantity: newStock,
        updatedAt: new Date()
      })
      .where(eq(productVariants.id, id))
      .returning();

    if (!updatedVariant) {
      return c.json(
        { message: "Failed to update variant stock" },
        HttpStatusCodes.INTERNAL_SERVER_ERROR
      );
    }

    return c.json(
      {
        message: "Variant stock updated successfully",
        variant: updatedVariant
      },
      HttpStatusCodes.OK
    );
  } catch (error) {
    console.error("Error updating variant stock:", error);
    return c.json(
      { message: "Internal server error" },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};
