import { relations } from "drizzle-orm/_relations";
import {
  boolean,
  customType,
  decimal,
  index,
  integer,
  json,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  unique,
  uuid,
  vector,
} from "drizzle-orm/pg-core";
import { timestamps, tsVector } from "../utils";
import { users } from "./auth";
import { courses } from "./courses";
import { sourceDetails } from "./sourceDetails";
import { topics } from "./topics";

export const answerTypeEnum = pgEnum("answer_type", [
  "text",
  "multiple_choice",
]);

const presentationId = customType<{
  data: string;
  notNull: true;
  default: true;
}>({
  dataType() {
    return "varchar";
  },
});

export const questions = pgTable(
  "questions",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    presentationId: presentationId("presentation_id", { length: 127 }),

    title: text("title").notNull(),

    body: json("body").$type<unknown>().notNull(),
    bodySearch: tsVector("body_search"),
    markScheme: json("mark_scheme").$type<unknown>(),

    bodyEmbedding: vector("body_embedding", { dimensions: 768 }),
    bodyEmbeddingOutOfDate: boolean("body_embedding_out_of_date")
      .default(true)
      .notNull(),

    markSchemeEmbedding: vector("mark_scheme_embedding", { dimensions: 768 }),
    markSchemeEmbeddingOutOfDate: boolean("mark_scheme_embedding_out_of_date")
      .default(true)
      .notNull(),

    difficulty: decimal("difficulty_level", {
      scale: 1,
      precision: 3,
    })
      .default("0")
      .notNull(),

    outOfSpec: boolean("out_of_spec").notNull().default(false),
    outOfSpecMessage: text("out_of_spec_message"),

    totalMarks: integer("total_marks").notNull(),

    sourceDetailsId: integer("source_details_id").notNull(),
    courseId: integer("course_id").notNull(),
    organizationId: uuid("organization_id").notNull(),

    sources: json("sources").$type<unknown>().notNull(),

    hidden: boolean("hidden").default(false).notNull(),

    creatorEmail: text("creator_email").references(() => users.email, {
      onDelete: "set null",
    }),

    ...timestamps,
  },
  (table) => [
    unique().on(table.organizationId, table.presentationId),
    index("idx_questions_body_search").using("gin", table.bodySearch),
    index("idx_questions_out_of_spec").on(table.outOfSpec),
    index("idx_body_embedding").using(
      "hnsw",
      table.bodyEmbedding.op("vector_cosine_ops"),
    ),
    index("idx_mark_scheme_embedding").using(
      "hnsw",
      table.markSchemeEmbedding.op("vector_cosine_ops"),
    ),
    index("idx_questions_course_id").on(table.courseId),
    index("idx_questions_hidden").on(table.hidden),
    index("idx_questions_difficulty").on(table.difficulty),
    index("idx_questions_total_marks").on(table.totalMarks),
  ],
);

export const questionsRelations = relations(questions, ({ one, many }) => ({
  sourceDetails: one(sourceDetails, {
    fields: [questions.sourceDetailsId],
    references: [sourceDetails.id],
  }),
  course: one(courses, {
    fields: [questions.courseId],
    references: [courses.id],
  }),
  questionsToTopics: many(questionsToTopics),
}));

export const questionDuplicates = pgTable(
  "question_duplicates",
  {
    courseId: integer("course_id").notNull(),
    questionId: integer("question_id").notNull(),
    duplicateId: integer("duplicate_id").notNull(),
    similarity: decimal("similarity", { precision: 5, scale: 4 }).notNull(),
    reviewed: boolean("reviewed").default(false).notNull(),
    detectedAt: timestamps.createdAt,
  },
  (table) => [
    primaryKey({
      columns: [table.questionId, table.duplicateId],
    }),
  ],
);

export const questionsToTopics = pgTable(
  "questions_to_topics",
  {
    questionId: integer("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    topicId: integer("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
    relevance: decimal("relevance", { precision: 2, scale: 1 })
      .notNull()
      .default("1.0"),
  },
  (table) => [
    primaryKey({
      columns: [table.topicId, table.questionId],
    }),
    index("idx_questions_to_topics_question_id").on(table.questionId),
  ],
);

export const questionsToTopicsRelations = relations(
  questionsToTopics,
  ({ one }) => ({
    question: one(questions, {
      fields: [questionsToTopics.questionId],
      references: [questions.id],
    }),
    topic: one(topics, {
      fields: [questionsToTopics.topicId],
      references: [topics.id],
    }),
  }),
);

type BaseQuestion = typeof questions.$inferSelect;

export type Question = BaseQuestion & {
  presentationId: string;
};

export type NewQuestion = typeof questions.$inferInsert;

export const questionSequences = pgTable("question_sequences", {
  courseId: integer("course_id").primaryKey(),
  lastNumber: integer("last_number").notNull().default(0),
});
