import { sql } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations, users } from "./auth.schema";

export const warehouses = pgTable("warehouse", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  organizationId: text("organization_id").references(() => organizations.id),

  userId: text("user_id")
    .references(() => users.id)
    .notNull(),

  name: text("name").notNull(),
  location: text("location"),

  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});
