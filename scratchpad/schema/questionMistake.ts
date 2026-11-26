import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { timestamps } from '../utils';

export const questionMistake = pgTable('question_mistake', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  userId: uuid('user_id').notNull(),
  questionId: integer('question_id').notNull(),
  organizationId: uuid('organization_id').notNull(),
  questionCourseId: integer('course_id').notNull(),
  attaches: boolean('attaches').default(false),
  isResolved: boolean('isResolved').default(false),
  ...timestamps,
});

export const uploadedMistakeFiles = pgTable('uploaded_mistake_files', {
  id: serial('id').primaryKey(),
  mistakeId: integer('mistake_id')
    .references(() => questionMistake.id, {
      onDelete: 'cascade',
    }),
  key: varchar('key', { length: 255 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  fileSize: integer('file_size').notNull(),
  mimeType: varchar('mime_type', { length: 255 }).notNull(),
  ...timestamps,
});

export type QuestionMistake = typeof questionMistake.$inferSelect;
export type NewQuestionMistake = typeof questionMistake.$inferInsert;

export type UploadedMistakeFile = typeof uploadedMistakeFiles.$inferSelect;
export type NewUploadedMistakeFile = typeof uploadedMistakeFiles.$inferInsert;
