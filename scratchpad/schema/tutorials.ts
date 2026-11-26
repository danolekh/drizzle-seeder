import {
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const tutorialCompletions = pgTable(
  'tutorial_completions',
  {
    tutorialName: text('tutorial_name').notNull(),
    userId: uuid('user_id').notNull(),

    completedAt: timestamp('completed_at', { mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    primaryKey({
      name: 'tutorial_completion_pk',
      columns: [t.tutorialName, t.userId],
    }),
  ],
);

export type TutorialCompletion = typeof tutorialCompletions.$inferSelect;
export type NewTutorialCompletion = typeof tutorialCompletions.$inferInsert;
