import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const indexingOperationTypeEnum = pgEnum('indexing_operation_type', [
  'index',
  'delete',
]);

export const indexingQueue = pgTable(
  'indexing_queue',
  {
    id: integer('id').generatedAlwaysAsIdentity().primaryKey(),
    courseId: integer('course_id').notNull(),
    questionId: integer('question_id').notNull(),
    operation: indexingOperationTypeEnum('operation').notNull(),
    status: text('status').default('pending').notNull(),

    createdAt: timestamp('created_at', { mode: 'string' })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { mode: 'string' })
      .defaultNow()
      .notNull(),
    processedAt: timestamp('processed_at', { mode: 'string' }),
    leaseExpiresAt: timestamp('lease_expires_at', { mode: 'string' }),
    attempts: integer('attempts').default(0).notNull(),

    error: text('error'),
  },
  (table) => [
    index('idx_indexing_queue_pending')
      .on(table.courseId, table.createdAt)
      .where(sql`${table.status} = 'pending'`),

    index('idx_indexing_queue_leased')
      .on(table.leaseExpiresAt)
      .where(sql`${table.status} = 'processing'`),
  ],
);
