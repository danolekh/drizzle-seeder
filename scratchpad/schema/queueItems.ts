import { sql } from 'drizzle-orm';
import {
  integer,
  json,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const queueItemStatus = pgEnum('queue_item_status_enum', [
  'pending',
  'processing',
  'error',
  'success',
  'abandoned',
]);

export type QueueItemStatus = (typeof queueItemStatus.enumValues)[number];

export const teQueueItems = pgTable('te_queue_items', {
  requestId: uuid('request_id').defaultRandom().primaryKey(),
  courseId: integer('course_id').notNull(),
  uploadedFileKey: text('uploaded_file_key').notNull(),
  status: queueItemStatus('status').default('pending').notNull(),
  stageOneResult: json('stage_one_result').$type<unknown>(),
  startedByEmail: text('started_by_email').notNull(),
  organizationId: text('organization_id').notNull(),
  messages: json('messages').$type<string[]>().notNull().default([]),
  progress: integer('progress').default(0).notNull(),
  startedAt: timestamp('started_at', { mode: 'string', withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  createdAt: timestamp('created_at', { mode: 'string' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export type TEQueueItem = typeof teQueueItems.$inferSelect;
export type NewTEQueueItem = typeof teQueueItems.$inferInsert;

export const mtQueueItems = pgTable('mt_queue_items', {
  requestId: uuid('request_id').defaultRandom().primaryKey(),
  courseId: integer('course_id').notNull(),
  uploadedFiles: json('uploaded_files')
    .$type<
      {
        title: string;
        key: string;
      }[]
    >()
    .notNull(),
  messages: json('messages').$type<string[]>().notNull().default([]),
  progress: integer('progress').default(0).notNull(),
  status: queueItemStatus('status').default('pending').notNull(),
  startedByEmail: text('started_by_email').notNull(),
  organizationId: text('organization_id').notNull(),
  startedAt: timestamp('started_at', { mode: 'string', withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  createdAt: timestamp('created_at', { mode: 'string' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export type MatchTypesQueueItem = typeof mtQueueItems.$inferSelect;
export type NewMatchTypesQueueItem = typeof mtQueueItems.$inferInsert;

export const mtResults = pgTable('question_document_grouping_result', {
  requestId: uuid('request_id').primaryKey(),
  result: json('result').$type<unknown>().notNull(),
});

export const qeQueueItems = pgTable('qe_queue_items', {
  requestId: uuid('request_id').defaultRandom().primaryKey(),
  courseId: integer('course_id').notNull(),
  documentsGroup: json('documents_group').$type<unknown>().notNull(),
  status: queueItemStatus('status').default('pending').notNull(),
  messages: json('messages').$type<string[]>().notNull().default([]),
  progress: integer('progress').default(0).notNull(),
  startedByEmail: text('started_by_email').notNull(),
  organizationId: text('organization_id').notNull(),
  startedAt: timestamp('started_at', { mode: 'string', withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  createdAt: timestamp('created_at', { mode: 'string' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export type QEQueueItem = typeof qeQueueItems.$inferSelect;
export type NewQEQueueItem = typeof qeQueueItems.$inferInsert;

export const labelingQueueItems = pgTable('labeling_queue_items', {
  requestId: uuid('request_id').defaultRandom().primaryKey(),
  courseId: integer('course_id').notNull(),
  uploadedFiles: json('uploaded_files')
    .$type<
      {
        key: string;
        url: string;
      }[]
    >()
    .notNull(),
  organizationId: text('organization_id').notNull(),
  status: queueItemStatus('status').default('pending').notNull(),
  startedAt: timestamp('started_at', { mode: 'string' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  createdAt: timestamp('created_at', { mode: 'string' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export type DocumentLabelingExtractionQueueItem =
  typeof labelingQueueItems.$inferSelect;
export type NewDocumentLabelingExtractionQueueItem =
  typeof labelingQueueItems.$inferInsert;
