import { relations } from "drizzle-orm/_relations";
import {
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
} from "drizzle-orm/pg-core";
import { timestamps } from "../utils";
import { users } from "./auth";
import { topics } from "./topics";

export const confidenceHistoryTypeEnum = pgEnum("confidence_history_type", [
  "Automatic",
  "Manual",
]);

export const topicConfidenceHistory = pgTable(
  "topic_confidence_history",
  {
    studentEmail: text("student_email").notNull(),
    topicId: integer("topic_id").notNull(),
    confidence: integer("confidence").notNull(),
    type: confidenceHistoryTypeEnum("type").notNull(),
    practiceId: integer("practice_id"),
    reason: text("reason"),
    change: integer("change"),
    ...timestamps,
  },
  (table) => [
    primaryKey({
      columns: [table.studentEmail, table.topicId, table.updatedAt],
    }),
    index("topic_confidence_history_student_email_idx").on(table.studentEmail),
    index("topic_confidence_history_topic_id_idx").on(table.topicId),
    index("topic_confidence_latest_idx").on(
      table.topicId,
      table.studentEmail,
      table.updatedAt.desc(),
    ),
  ],
);

export type TopicConfidenceHistory = typeof topicConfidenceHistory.$inferSelect;

export const topicConfidenceHistoryRelations = relations(
  topicConfidenceHistory,
  ({ one }) => ({
    student: one(users, {
      fields: [topicConfidenceHistory.studentEmail],
      references: [users.email],
    }),
    topic: one(topics, {
      fields: [topicConfidenceHistory.topicId],
      references: [topics.id],
    }),
  }),
);
