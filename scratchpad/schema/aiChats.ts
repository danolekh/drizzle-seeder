import { relations } from "drizzle-orm/_relations";
import { json, pgTable, text, uuid, varchar } from "drizzle-orm/pg-core";
import { timestamps } from "../utils";

export const aiChats = pgTable("ai_chats", {
  id: text("id").primaryKey(),

  userId: uuid("user_id").notNull(),

  ...timestamps,
});

export type DBAIChat = typeof aiChats.$inferSelect;

export const aiChatMessages = pgTable("ai_chat_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  chatId: text("chat_id").notNull(),

  role: varchar("role").notNull(),
  parts: json("parts").notNull(),
  attachments: json("attachments").$type<unknown[]>().notNull(),

  ...timestamps,
});

export type DBAIMessage = typeof aiChatMessages.$inferSelect;

export const aiChatMessageRelations = relations(aiChatMessages, ({ one }) => ({
  chat: one(aiChats, {
    fields: [aiChatMessages.chatId],
    references: [aiChats.id],
  }),
}));

export const aiChatRelations = relations(aiChats, ({ many }) => ({
  messages: many(aiChatMessages),
}));
