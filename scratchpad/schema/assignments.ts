import { relations } from "drizzle-orm/_relations";
import {
  decimal,
  integer,
  json,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { timestamps } from "../utils";
import { users } from "./auth";
import { classes } from "./classes";
import { organizations } from "./organizations";
import { questions } from "./questions";

export const assignmentSubmissionStatus = pgEnum(
  "assignment_submission_status",
  ["handed_in", "returned"],
);

export const assignments = pgTable("assignments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),

  name: text("name").notNull(),
  description: text("description"),
  dueDateTime: timestamp("due_date_time", { mode: "string" }).notNull(),

  questions: json("questions").$type<number[]>().notNull(),
  packId: integer("pack_id"),

  practiceConfiguration: json("practice_configuration")
    .$type<unknown>()
    .notNull(),

  classId: integer("class_id").notNull(),
  teacherId: uuid("teacher_id").notNull(),
  organizationId: uuid("organization_id").notNull(),

  ...timestamps,
});

export const assignmentsToPracticeSessions = pgTable(
  "assignments_to_practice_sessions",
  {
    assignmentId: integer("assignment_id").notNull(),
    practiceSessionId: integer("practice_session_id").notNull(),
    status: assignmentSubmissionStatus("status").notNull().default("handed_in"),
    ...timestamps,
  },
  (table) => [
    primaryKey({
      columns: [table.assignmentId, table.practiceSessionId],
    }),
  ],
);

export const assignmentAnswersToAIScores = pgTable(
  "assignment_answers_to_ai_scores",
  {
    assignmentId: integer("assignment_id").notNull(),
    attempterEmail: text("attempter_email").notNull(),
    questionId: integer("question_id").notNull(),
    subquestionPath: text("subquestion_path").notNull(),
    aiScore: decimal("ai_score", { precision: 10, scale: 2 }).notNull(),
    aiNotes: text("ai_notes"),
  },
  (table) => [
    primaryKey({
      columns: [
        table.assignmentId,
        table.questionId,
        table.subquestionPath,
        table.attempterEmail,
      ],
    }),
  ],
);

export const assignmentsRelations = relations(assignments, ({ one, many }) => ({
  class: one(classes, {
    fields: [assignments.classId],
    references: [classes.id],
  }),
  teacher: one(users, {
    fields: [assignments.teacherId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [assignments.organizationId],
    references: [organizations.id],
  }),
  assignmentAnswersToAIScores: many(assignmentAnswersToAIScores),
  assignmentsToPracticeSessions: many(assignmentsToPracticeSessions),
}));

export const assignmentsToPracticeSessionsRelations = relations(
  assignmentsToPracticeSessions,
  ({ one }) => ({
    assignment: one(assignments, {
      fields: [assignmentsToPracticeSessions.assignmentId],
      references: [assignments.id],
    }),
  }),
);

export const assignmentAnswersToAIScoresRelations = relations(
  assignmentAnswersToAIScores,
  ({ one }) => ({
    assignment: one(assignments, {
      fields: [assignmentAnswersToAIScores.assignmentId],
      references: [assignments.id],
    }),
    question: one(questions, {
      fields: [assignmentAnswersToAIScores.questionId],
      references: [questions.id],
    }),
  }),
);
