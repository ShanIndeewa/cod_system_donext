// import { db } from "@api/db";
//@ts-nocheck
import { carts } from "core/database/schema";
import { Cart } from "core/database/schema";
import { APIRouteHandler } from "@/types";


export async function selectOrCreateCart(
  userId: string
): Promise<Cart | undefined> {

  const db= c.get("db");

  // Check if the user already has a cart
  const existingCart = await db.query.carts.findFirst({
    where: (fields, { eq }) => eq(fields.userId, userId)
  });

  // If not exisiting cart, create a new one
  if (!existingCart) {
    const [newCart] = await db
      .insert(carts)
      .values({
        userId: userId
      })
      .returning();

    if (!newCart) return undefined;

    const fullCart = await db.query.carts.findFirst({
      where: (fields, { eq }) => eq(fields.id, newCart.id)
    });

    return fullCart;
  }

  return existingCart;
}
