import { relations } from "drizzle-orm/_relations";
import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { timestamps } from "../utils";
import { users } from "./auth";
import { courses } from "./courses";
import { questions } from "./questions";
import { sourceDetails } from "./sourceDetails";

export const questionPackType = pgEnum("question_pack_type", [
  "automatic",
  "manual",
]);

export const questionPacks = pgTable("question_pack", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),

  courseId: integer("course_id").notNull(),
  organizationId: uuid("organization_id").notNull(),

  creatorEmail: text("creator_email").references(() => users.email, {
    onDelete: "set null",
  }),

  type: questionPackType("type").notNull(),

  sourceDetailsId: integer("source_details_id"),

  hidden: boolean("hidden").default(false).notNull(),

  ...timestamps,
});

export const questionPacksRelations = relations(
  questionPacks,
  ({ many, one }) => ({
    questionPacksToQuestions: many(questionPacksToQuestions),
    course: one(courses, {
      fields: [questionPacks.courseId],
      references: [courses.id],
    }),
    sourceDetails: one(sourceDetails, {
      fields: [questionPacks.sourceDetailsId],
      references: [sourceDetails.id],
    }),
  }),
);

export const sharedQuestionPacks = pgTable(
  "shared_question_packs",
  {
    questionPackId: integer("question_pack_id").notNull(),
    recipientEmail: text("email").notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.questionPackId, table.recipientEmail],
    }),
  ],
);

export const questionPacksToQuestions = pgTable("question_packs_to_questions", {
  packId: integer("pack_id").references(() => questionPacks.id, {
    onDelete: "cascade",
  }),
  questionId: integer("question_id").references(() => questions.id, {
    onDelete: "cascade",
  }),
  order: integer("order").notNull(),
});

export const questionPacksToQuestionsRelations = relations(
  questionPacksToQuestions,
  ({ one }) => ({
    questionPack: one(questionPacks, {
      fields: [questionPacksToQuestions.packId],
      references: [questionPacks.id],
    }),
    question: one(questions, {
      fields: [questionPacksToQuestions.questionId],
      references: [questions.id],
    }),
  }),
);

export type QuestionPack = typeof questionPacks.$inferSelect;
export type NewQuestionPack = typeof questionPacks.$inferInsert;
