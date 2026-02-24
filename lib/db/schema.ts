import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core"

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  anonymousId: text("anonymous_id").notNull(),
  email: text("email"),
  countrySlug: text("country_slug"),
  visaTypeSlug: text("visa_type_slug"),
  state: text("state").notNull().default("{}"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
})

export const submissions = sqliteTable("submissions", {
  id: text("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .references(() => sessions.id, { onDelete: "cascade" }),
  payload: text("payload").notNull(),
  status: text("status").notNull().default("draft"),
  validationResult: text("validation_result"),
  paidAt: text("paid_at"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
})

export const auditLog = sqliteTable("audit_log", {
  id: text("id").primaryKey(),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  action: text("action").notNull(),
  changedBy: text("changed_by"),
  diff: text("diff"),
  createdAt: text("created_at").notNull(),
})
