import { sql } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations, users } from "./auth.schema";
import { couriers } from "./couriers.schema";
import { orders } from "./orders.schema";

export const deliveries = pgTable("deliverie", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  organizationId: text("organization_id").references(() => organizations.id),

  userId: text("user_id")
    .references(() => users.id)
    .notNull(),
  orderId: text("order_id").references(() => orders.id),
  courierId: text("courier_id").references(() => couriers.id),
  waybillNumber: text("waybill_number"),
  status: text("status"), // dispatched, delivered, failed, returned

  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});
