import { relations } from "drizzle-orm/_relations";
import {
  index,
  integer,
  pgTable,
  primaryKey,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { courses } from "./courses";
import { onboardingStatesToClasses } from "./onboardingState";
import { organizations } from "./organizations";

export const classes = pgTable(
  "classes",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity({
      startWith: 2000,
    }),
    code: varchar("code", { length: 20 }).notNull(),
    name: varchar("name", { length: 512 }).notNull(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, {
        onDelete: "cascade",
      }),
  },
  (table) => [index("name_idx").on(table.name)],
);

export const classesRelations = relations(classes, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [classes.organizationId],
    references: [organizations.id],
  }),
  teachersToClasses: many(teachersToClasses),
  studentsToClasses: many(studentsToClasses),
  classesToCourses: many(classesToCourses),
  onboardingStatesToClasses: many(onboardingStatesToClasses),
}));

export type Class = typeof classes.$inferSelect;
export type NewClass = typeof classes.$inferInsert;

export const classesToCourses = pgTable(
  "classes_to_courses",
  {
    courseId: integer("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    classId: integer("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.courseId, table.classId] }),
    index("classes_to_courses_class_id_idx").on(table.classId),
    index("classes_to_courses_course_id_idx").on(table.courseId),
  ],
);

export const teachersToClasses = pgTable(
  "teachers_to_classes",
  {
    teacherEmail: varchar("teacher_email", { length: 512 }).notNull(),
    classId: integer("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.teacherEmail, table.classId] }),
    index("teachers_to_classes_class_id_idx").on(table.classId),
  ],
);

export const studentsToClasses = pgTable(
  "students_to_classes",
  {
    studentEmail: varchar("student_email", { length: 512 }).notNull(),
    classId: integer("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.studentEmail, table.classId] }),
    index("students_to_classes_class_id_idx").on(table.classId),
  ],
);

export type TeachersToClasses = typeof teachersToClasses.$inferSelect;
export type StudentsToClasses = typeof studentsToClasses.$inferSelect;
export type ClassesToCourses = typeof classesToCourses.$inferSelect;

export const classesToCoursesRelations = relations(
  classesToCourses,
  ({ one }) => ({
    class: one(classes, {
      fields: [classesToCourses.classId],
      references: [classes.id],
    }),
    course: one(courses, {
      fields: [classesToCourses.courseId],
      references: [courses.id],
    }),
  }),
);

export const teachersToClassesRelations = relations(
  teachersToClasses,
  ({ one }) => ({
    class: one(classes, {
      fields: [teachersToClasses.classId],
      references: [classes.id],
    }),
    teacher: one(users, {
      fields: [teachersToClasses.teacherEmail],
      references: [users.email],
    }),
  }),
);

export const studentsToClassesRelations = relations(
  studentsToClasses,
  ({ one }) => ({
    class: one(classes, {
      fields: [studentsToClasses.classId],
      references: [classes.id],
    }),
    student: one(users, {
      fields: [studentsToClasses.studentEmail],
      references: [users.email],
    }),
  }),
);
