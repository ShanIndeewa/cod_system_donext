import { sql } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations, users } from "./auth.schema";
import { customers } from "./customers.schema";

export const orders = pgTable("order", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  organizationId: text("organization_id").references(() => organizations.id),

  userId: text("user_id")
    .references(() => users.id)
    .notNull(),

  orderNumber: text("order_number").unique(),

  customerId: text("customer_id").references(() => customers.id),
  status: text("status").notNull(), // confirmed, packing, dispatched, delivered, returned

  totalAmount: text("total_amount").notNull(),
  paymentType: text("payment_type").default("COD"),

  createdBy: text("created_by").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});
