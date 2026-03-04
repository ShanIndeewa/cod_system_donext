import { sql } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations, users } from "./auth.schema";

export const leads = pgTable("lead", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  organizationId: text("organization_id").references(() => organizations.id),

  userId: text("user_id")
    .references(() => users.id)
    .notNull(),

  source: text("source").notNull(), // meta, whatsapp, call
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  address: text("address"),
  region: text("region"),

  status: text("status").notNull(), // new, no_answer, callback, confirmed, lost
  assignedTo: text("assigned_to").references(() => users.id),

  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});
