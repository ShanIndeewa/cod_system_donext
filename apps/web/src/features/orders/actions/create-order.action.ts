"use server";

import { revalidatePath } from "next/cache";
import { getClient } from "@/lib/rpc/server";
import type { InsertOrderT } from "core/zod";

export async function createOrder(data: InsertOrderT) {
  const rpcClient = await getClient();

  const res = await rpcClient.api.orders.$post({ json: data });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any)?.message || "Failed to create order");
  }

  revalidatePath("/admin/orders");
  return res.json();
}
