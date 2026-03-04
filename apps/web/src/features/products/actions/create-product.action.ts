"use server";

import { revalidatePath } from "next/cache";
import { getClient } from "@/lib/rpc/server";
import type { InsertProductT } from "core/zod";

export async function createProduct(data: InsertProductT) {
  if (!data?.name) {
    throw new Error("Product name is required")
  }

  const rpcClient = await getClient()

  const res = await rpcClient.api.products.$post({
    json: data,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    console.error("Failed to create product:", err)
    throw new Error(err?.message || "Failed to create product")
  }

  const product = await res.json()

  // revalidate product listing (adjust path if your listing lives elsewhere)
  try {
    revalidatePath("/products")
  } catch (e) {
    // ignore; revalidation only applies in certain Next.js contexts
  }

  return product
}
