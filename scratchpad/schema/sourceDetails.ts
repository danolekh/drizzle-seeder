import { integer, pgEnum, pgTable, text, uuid } from 'drizzle-orm/pg-core';

export const examboardEnum = pgEnum('examboard', [
  'AQA',
  'Edexcel (Pearson)',
  'OCR',
  'WJEC',
  'CCEA',
  'Other',
  'Unknown',
]);

export type ExamboardEnum = (typeof examboardEnum.enumValues)[number];

export const levelEnum = pgEnum('level', [
  'AS-Level',
  'A-Level',
  'GCSE',
  'Other',
  'Unknown',
]);

export type LevelEnum = (typeof levelEnum.enumValues)[number];

export const sourceDetails = pgTable('source_details', {
  id: integer('id')
    .generatedAlwaysAsIdentity()
    .primaryKey(),
  examBoard: examboardEnum('examboard').notNull(),
  level: levelEnum('level').notNull(),
  questionPaperKey: text('question_paper_key').notNull(),
  markSchemeKey: text('mark_scheme_key').notNull(),
  notes: text('notes'),
  organizationId: uuid('organization_id').notNull(),
  requestId: uuid('request_id'),
});

export type SourceDetail = typeof sourceDetails.$inferSelect;
export type NewSourceDetail = typeof sourceDetails.$inferInsert;
