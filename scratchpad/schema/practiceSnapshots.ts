import { sql } from 'drizzle-orm';
import { integer, json, pgTable, timestamp } from 'drizzle-orm/pg-core';
import { timestamps } from '../utils';

export const practiceSnapshots = pgTable('practice_snapshots', {
  id: integer('id')
    .generatedAlwaysAsIdentity()
    .primaryKey(),
  packId: integer('pack_id'),

  questions: json('questions').$type<number[]>().notNull(),

  totalAvailableMarks: integer('total_available_marks').notNull(),

  lastUsedAt: timestamp('last_updated_at', { mode: 'string' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),

  createdAt: timestamps.createdAt,
});

export type PracticeSnapshot = typeof practiceSnapshots.$inferSelect;
export type NewPracticeSnapshot = typeof practiceSnapshots.$inferInsert;
