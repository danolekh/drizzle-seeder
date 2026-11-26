import { index, integer, json, pgTable, text, uuid } from "drizzle-orm/pg-core";

import { timestamps } from "../utils";
import { users } from "./auth";
import { questionPacks } from "./questionPacks";
import { relations } from "drizzle-orm/_relations";

export const worksheets = pgTable(
  "worksheets",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity({
      startWith: 5000,
    }),
    organizationId: uuid("organization_id").notNull(),
    body: json("body").$type<unknown>().notNull(),
    packId: integer("pack_id").notNull(),
    creatorEmail: text("creator_email")
      .notNull()
      .references(() => users.email, {
        onDelete: "cascade",
      }),
    ...timestamps,
  },
  (table) => [index("worksheets_pack_id_idx").on(table.packId)],
);

export type Worksheet = typeof worksheets.$inferSelect;
export type NewWorksheet = typeof worksheets.$inferInsert;

export const worksheetRelations = relations(worksheets, ({ one }) => ({
  pack: one(questionPacks, {
    fields: [worksheets.packId],
    references: [questionPacks.id],
  }),
  creator: one(users, {
    fields: [worksheets.creatorEmail],
    references: [users.email],
  }),
}));
