import { sql } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations, users } from "./auth.schema";

export const customers = pgTable("customer", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  organizationId: text("organization_id").references(() => organizations.id),

  userId: text("user_id")
    .references(() => users.id)
    .notNull(),

  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  address: text("address"),
  category: text("category").notNull(), // golden, normal, blacklisted
  codRiskScore: text("cod_risk_score"), // low, medium, high

  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});
