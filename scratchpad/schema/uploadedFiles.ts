import { sql } from "drizzle-orm";
import {
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { relations } from "drizzle-orm/_relations";

export const uploadedFiles = pgTable("uploaded_file", {
  key: text("key").primaryKey(),
  title: varchar("title", { length: 512 }).notNull(),

  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type", { length: 100 }).notNull(),

  uploadedByEmail: text("uploaded_by_email"),
  uploadedAt: timestamp("created_at", { mode: "string" })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export type UploadedFile = typeof uploadedFiles.$inferSelect;
export type NewUploadedFile = typeof uploadedFiles.$inferInsert;

export const uploadedFileRelations = relations(uploadedFiles, ({ one }) => ({
  uploader: one(users, {
    fields: [uploadedFiles.uploadedByEmail],
    references: [users.email],
  }),
}));
