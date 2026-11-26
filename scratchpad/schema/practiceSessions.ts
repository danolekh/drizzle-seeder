import {
  boolean,
  index,
  integer,
  json,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import { timestamps } from '../utils';
import { users } from './auth';

export const markingMethodType = pgEnum(
  'marking_method_type',
  ['immediate', 'deferred', 'manual'],
);

export const practiceAttempStatus = pgEnum(
  'practice_attempt_status',
  ['in_progress', 'awaiting_marking', 'completed'],
);

export const practiceSessions = pgTable(
  'practice_attempts',
  {
    id: integer('id')
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    snapshotId: integer('practice_snapshot_id')
      .notNull(),
    assignmentId: integer('assignment_id'),

    attempterEmail: text('attempter_email')
      .notNull()
      .references(() => users.email, {
        onDelete: 'cascade',
      }),

    markingMethod: markingMethodType('marking_method').default('immediate'),
    timeLimit: integer('time_limit'),

    status: practiceAttempStatus('status').default('in_progress'),
    startedAt: timestamp('started_at', { mode: 'string' })
      .defaultNow()
      .notNull(),
    completedAt: timestamp('completed_at', { mode: 'string' }),

    currentQuestionIndex: integer('current_question_index'),
    currentMarkingQuestionIndex: integer('current_marking_question_index'),

    totalTimeSpent: integer('total_time_spent').default(0).notNull(),
    score: integer('score'),

    updatedAt: timestamps.updatedAt,
  },
  (table) => [
    index('practice_sessions_assignment_id_idx').on(table.assignmentId),
  ],
);

export type PracticeSession = typeof practiceSessions.$inferSelect;
export type NewPracticeSession = typeof practiceSessions.$inferInsert;

export const questionAttempts = pgTable(
  'question_attempts',
  {
    sessionId: integer('practice_attempt_id')
      .notNull()
      .references(() => practiceSessions.id, {
        onDelete: 'cascade',
      }),
    questionId: integer('question_id').notNull(),
    totalTimeSpent: integer('total_time_spent').default(0).notNull(),
    timeIsUp: boolean('time_is_up').notNull().default(false),
  },
  (table) => [
    primaryKey({
      columns: [table.sessionId, table.questionId],
    }),
  ],
);

export type QuestionAttempt = typeof questionAttempts.$inferSelect;
export type NewQuestionAttempt = typeof questionAttempts.$inferInsert;

export const subquestionAttempts = pgTable(
  'subquestion_attempts',
  {
    sessionId: integer('practice_attempt_id')
      .notNull()
      .references(() => practiceSessions.id, {
        onDelete: 'cascade',
      }),
    questionId: integer('question_id').notNull(),
    subquestionPath: text('subquestion_path').notNull(),
    answerText: text('answer_text'),
    answerUploadedFiles: json('answer_uploaded_files').$type<unknown[]>(),
    marksAwarded: integer('marks_awarded').default(0).notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.sessionId, table.questionId, table.subquestionPath],
    }),
  ],
);

export type SubquestionAttempt = typeof subquestionAttempts.$inferSelect;
export type NewSubquestionAttempt = typeof subquestionAttempts.$inferInsert;
