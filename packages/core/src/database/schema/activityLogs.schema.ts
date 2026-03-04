import { sql } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations, users } from "./auth.schema";

export const activityLogs = pgTable("activityLog", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  organizationId: text("organization_id").references(() => organizations.id),

  userId: text("user_id")
    .references(() => users.id)
    .notNull(),

  entity: text("entity"), // lead, order, inventory
  entityId: text("entity_id"),
  action: text("action"),
  performedBy: text("performed_by").references(() => users.id),

  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});
