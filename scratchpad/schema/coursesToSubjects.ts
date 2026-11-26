import { relations } from "drizzle-orm/_relations";
import { index, integer, pgTable, primaryKey } from "drizzle-orm/pg-core";
import { courses } from "./courses";
import { subjects } from "./subjects";

export const coursesToSubjects = pgTable(
  "courses_to_subjects",
  {
    subjectId: integer("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    courseId: integer("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.subjectId, table.courseId] }),
    index("courses_to_subjects_subject_id_idx").on(table.subjectId),
    index("courses_to_subjects_course_id_idx").on(table.courseId),
  ],
);

export const coursesToSubjectsRelations = relations(
  coursesToSubjects,
  ({ one }) => ({
    course: one(courses, {
      fields: [coursesToSubjects.courseId],
      references: [courses.id],
    }),
    subject: one(subjects, {
      fields: [coursesToSubjects.subjectId],
      references: [subjects.id],
    }),
  }),
);
