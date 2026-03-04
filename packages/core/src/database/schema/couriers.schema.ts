import { sql } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations, users } from "./auth.schema";

export const couriers = pgTable("courier", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  organizationId: text("organization_id").references(() => organizations.id),

  userId: text("user_id")
    .references(() => users.id)
    .notNull(),

  name: text("name").notNull(),
  serviceCharge: text("service_charge"),

  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});
