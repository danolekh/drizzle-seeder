import { relations } from "drizzle-orm/_relations";
import {
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { timestamps } from "../utils";
import { users } from "./auth";
import { coursesToSubjects } from "./coursesToSubjects";
import { onboardingStatesToSubjects } from "./onboardingState";
import { organizations } from "./organizations";

export const subjects = pgTable(
  "subjects",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity({
      startWith: 1000,
    }),
    name: varchar("name", { length: 512 }).notNull(),
    description: text("description"),
    organizationId: uuid("organization_id").notNull(),
    superTeacherEmail: text("super_teacher_email").notNull(),
    ...timestamps,
  },
  (table) => [index("subjects_org_id_idx").on(table.organizationId)],
);

export type Subject = typeof subjects.$inferSelect;
export type NewSubject = typeof subjects.$inferInsert;

export const subjectsRelations = relations(subjects, ({ many, one }) => ({
  organization: one(organizations, {
    fields: [subjects.organizationId],
    references: [organizations.id],
  }),
  superTeacher: one(users, {
    fields: [subjects.superTeacherEmail],
    references: [users.email],
  }),
  coursesToSubjects: many(coursesToSubjects),
  teachersToSubjects: many(teachersToSubjects),
  onboardingStatesToSubjects: many(onboardingStatesToSubjects),
}));

export const teachersToSubjects = pgTable(
  "teachers_to_subjects",
  {
    teacherEmail: text("teacher_email").notNull(),
    subjectId: integer("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.teacherEmail, table.subjectId] }),
    index("teachers_to_subjects_subject_id_idx").on(table.subjectId),
  ],
);

export const teachersToSubjectsRelations = relations(
  teachersToSubjects,
  ({ one }) => ({
    subject: one(subjects, {
      fields: [teachersToSubjects.subjectId],
      references: [subjects.id],
    }),
    teacher: one(users, {
      fields: [teachersToSubjects.teacherEmail],
      references: [users.email],
    }),
  }),
);
