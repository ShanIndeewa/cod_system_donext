import { sql } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations, users } from "./auth.schema";
import { orders } from "./orders.schema";
import { packingStages } from "./packingStages.schema";

export const packingLogs = pgTable("packingLog", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  organizationId: text("organization_id").references(() => organizations.id),

  userId: text("user_id")
    .references(() => users.id)
    .notNull(),

  orderId: text("order_id").references(() => orders.id),
  stageId: text("stage_id").references(() => packingStages.id),
  checkedBy: text("checked_by").references(() => users.id),
  checkedAt: timestamp("checked_at").defaultNow(),

  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});
