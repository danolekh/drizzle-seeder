import { relations } from "drizzle-orm/_relations";
import {
  index,
  json,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { organizations } from "./organizations";
import { SQL, sql } from "drizzle-orm";

export const userRoleEnum = pgEnum("user_role", [
  "SUPER-MANAGER",
  "MANAGER",
  "SUPER-ADMIN",
  "ADMIN",
  "TEACHER",
  "STUDENT",
]);

export type UserRole = (typeof userRoleEnum.enumValues)[number];

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name"),
    email: text("email").unique().notNull(),
    image: text("image").generatedAlwaysAs((): SQL => sql`hi ${users.name}`),
    role: userRoleEnum("role"),
    organizationId: uuid("organization_id").references(() => organizations.id, {
      onDelete: "set null",
    }),
  },
  (table) => [index("users_organization_id_idx").on(table.organizationId)],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export const usersRelations = relations(users, ({ many, one }) => ({
  sessions: many(sessions),
}));

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", {
    withTimezone: true,
    mode: "string",
  }).notNull(),
});

export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;

export const sessionRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const magicLinkStatusEnum = pgEnum("magic_link_status", [
  "pending",
  "successful",
]);

export type MagicLinkStatus = (typeof magicLinkStatusEnum.enumValues)[number];

export const magicLinks = pgTable(
  "magic_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    meta: json("meta").$type<unknown>().notNull(),
    organizationId: uuid("organization_id").references(() => organizations.id, {
      onDelete: "cascade",
    }),
    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }).notNull(),
    status: magicLinkStatusEnum("status").notNull().default("pending"),
  },
  (t) => [unique("magic_links_unique_idx").on(t.email, t.organizationId)],
);

export type MagicLink = typeof magicLinks.$inferSelect;
export type NewMagicLink = typeof magicLinks.$inferInsert;
