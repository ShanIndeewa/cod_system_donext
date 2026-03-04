"use server";

import { revalidatePath } from "next/cache";
import { getClient } from "@/lib/rpc/server";
import type { InsertWarehouseT } from "core/zod";

export async function createWarehouse(data: InsertWarehouseT) {
  if (!data?.name) {
    throw new Error("Warehouse name is required")
  }

  const rpcClient = await getClient()

  const res = await rpcClient.api.warehouses.$post({
    json: data,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    console.error("Failed to create warehouse:", err)
    throw new Error(err?.message || "Failed to create warehouse")
  }

  const warehouse = await res.json()

  // revalidate warehouse listing (adjust path if your listing lives elsewhere)
  try {
    revalidatePath("/warehouses")
  } catch (e) {
    // ignore; revalidation only applies in certain Next.js contexts
  }

  return warehouse
}
