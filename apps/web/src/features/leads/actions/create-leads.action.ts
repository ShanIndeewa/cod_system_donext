"use server";

import { revalidatePath } from "next/cache";
import { getClient } from "@/lib/rpc/server";
import type { InsertLeadT } from "core/zod";

export async function createLead(data: InsertLeadT) {
  if (!data?.fullName) {
    throw new Error("Full name is required")
  }

  if (!data?.phone) {
    throw new Error("Phone is required")
  }

  const rpcClient = await getClient()

  const res = await rpcClient.api.leads.$post({
    json: data,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    console.error("Failed to create lead:", err)
    throw new Error(err?.message || "Failed to create lead")
  }

  const lead = await res.json()

  // revalidate lead listing
  try {
    revalidatePath("/leads")
  } catch (e) {
    // ignore; revalidation only applies in certain Next.js contexts
  }

  return lead
}
