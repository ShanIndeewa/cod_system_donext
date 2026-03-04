import { sql } from "drizzle-orm";
import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations, users } from "./auth.schema";
import { products } from "./products.schema";
import { warehouses } from "./warehouses.schema";

export const inventorys = pgTable("inventory", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  organizationId: text("organization_id").references(() => organizations.id),

  userId: text("user_id")
    .references(() => users.id)
    .notNull(),

  productId: text("product_id").references(() => products.id),
  warehouseId: text("warehouse_id").references(() => warehouses.id),
  stock: text("stock").notNull(), // stored as text → parsed as number in Zod
  lowStockAlert: boolean("low_stock_alert").default(false),

  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});
