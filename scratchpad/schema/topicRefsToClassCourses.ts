import { integer, pgEnum, pgTable, primaryKey } from 'drizzle-orm/pg-core';

export const topicRefStatus = pgEnum('topic_ref_status', [
  'not_started',
  'in_progress',
  'completed',
]);

export const topicRefsToClassCourses = pgTable(
  'topic_refs_to_class_courses',
  {
    classId: integer('class_id').notNull(),
    courseId: integer('course_id').notNull(),
    topicId: integer('topic_id').notNull(),
    status: topicRefStatus('status').default('not_started').notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.classId, table.courseId, table.topicId],
    }),
  ],
);

export type TopicClassRef = typeof topicRefsToClassCourses.$inferSelect;
export type NewTopicClassRef = typeof topicRefsToClassCourses.$inferInsert;
