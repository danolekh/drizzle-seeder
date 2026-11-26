import { relations } from "drizzle-orm/_relations";
import { pgTable, primaryKey, text, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { organizations } from "./organizations";

export const organizationsToAdmins = pgTable(
  "organizations_to_admins",
  {
    adminEmail: text("admin_email")
      .notNull()
      .references(() => users.email, {
        onDelete: "cascade",
      }),
    organizationId: uuid("organization_id").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.adminEmail, table.organizationId] }),
  ],
);

export const organizationsToAdminsRelations = relations(
  organizationsToAdmins,
  ({ one }) => ({
    organization: one(organizations, {
      fields: [organizationsToAdmins.organizationId],
      references: [organizations.id],
    }),
    admin: one(users, {
      fields: [organizationsToAdmins.adminEmail],
      references: [users.email],
    }),
  }),
);
