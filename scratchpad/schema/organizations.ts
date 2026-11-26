import { relations } from "drizzle-orm/_relations";
import { boolean, pgTable, text, uuid, varchar } from "drizzle-orm/pg-core";
import { timestamps } from "../utils";
import { users } from "./auth";
import { emailMatchingRules } from "./emailMatchingRules";
import { organizationsToAdmins } from "./organizationsToAdmins";
import { subjects } from "./subjects";
import { uploadedFiles } from "./uploadedFiles";

export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 512 }).notNull().unique(),
  superAdminEmail: text("super_admin_email").notNull(),
  emailDomain: varchar("email_domain").unique(),
  logoKey: text("logo_key"),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: timestamps.createdAt,
});

export type Organization = typeof organizations.$inferSelect;
export type NewOrganization = typeof organizations.$inferInsert;

export const organizationsRelations = relations(
  organizations,
  ({ many, one }) => ({
    subjects: many(subjects),
    logo: one(uploadedFiles, {
      fields: [organizations.logoKey],
      references: [uploadedFiles.key],
    }),
    superAdmin: one(users, {
      fields: [organizations.superAdminEmail],
      references: [users.email],
    }),
    emailMatchingRules: many(emailMatchingRules),
    organizationsToAdmins: many(organizationsToAdmins),
  }),
);
