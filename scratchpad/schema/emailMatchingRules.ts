import { relations } from "drizzle-orm/_relations";
import {
  index,
  integer,
  pgEnum,
  pgTable,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { timestamps } from "../utils";
import { organizations } from "./organizations";

const userRoleEnum = pgEnum("user_role", [
  "SUPER-MANAGER",
  "MANAGER",
  "SUPER-ADMIN",
  "ADMIN",
  "TEACHER",
  "STUDENT",
]);

export const emailMatchingRules = pgTable(
  "email_matching_rules",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    organizationId: uuid("organization_id").references(() => organizations.id, {
      onDelete: "cascade",
    }),
    role: userRoleEnum("role").notNull(),
    pattern: varchar("pattern", { length: 255 }).notNull(),
    createdAt: timestamps.createdAt,
  },
  (table) => [
    index("email_matching_rules_org_id_idx").on(table.organizationId),
  ],
);

export type EmailMatchingRule = typeof emailMatchingRules.$inferSelect;
export type NewEmailMatchingRule = typeof emailMatchingRules.$inferInsert;

export const emailMatchingRulesRelations = relations(
  emailMatchingRules,
  ({ one }) => ({
    organization: one(organizations, {
      fields: [emailMatchingRules.organizationId],
      references: [organizations.id],
    }),
  }),
);
