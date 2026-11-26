import { relations } from "drizzle-orm/_relations";
import {
  boolean,
  integer,
  pgTable,
  primaryKey,
  text,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { classes } from "./classes";
import { organizations } from "./organizations";
import { subjects } from "./subjects";

export const studentApplications = pgTable("student_application", {
  userEmail: text("user_email")
    .references(() => users.email, {
      onDelete: "cascade",
    })
    .primaryKey(),
  organizationId: uuid("organization_id")
    .references(() => organizations.id, {
      onDelete: "cascade",
    })
    .notNull(),
  roleMatched: boolean("role_matched").default(false).notNull(),
});

export type StudentApplication = typeof studentApplications.$inferSelect;
export type NewStudentApplication = typeof studentApplications.$inferInsert;

export const studentApplicationsToClasses = pgTable(
  "student_applications_to_classes",
  {
    studentEmail: text("student_email")
      .references(() => users.email, {
        onDelete: "cascade",
      })
      .notNull(),
    classId: integer("class_id")
      .references(() => classes.id, {
        onDelete: "cascade",
      })
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.studentEmail, table.classId] })],
);

export const studentApplicationsToClassesRelations = relations(
  studentApplicationsToClasses,
  ({ one }) => ({
    student: one(users, {
      fields: [studentApplicationsToClasses.studentEmail],
      references: [users.email],
    }),
    class: one(classes, {
      fields: [studentApplicationsToClasses.classId],
      references: [classes.id],
    }),
  }),
);

export type StudentApplicationsToClasses =
  typeof studentApplicationsToClasses.$inferSelect;

export type NewStudentApplicationsToClasses =
  typeof studentApplicationsToClasses.$inferInsert;

export const teacherApplications = pgTable("teacher_application", {
  userEmail: text("user_email")
    .references(() => users.email, {
      onDelete: "cascade",
    })
    .primaryKey(),
  organizationId: uuid("organization_id")
    .references(() => organizations.id, {
      onDelete: "cascade",
    })
    .notNull(),
});

export type TeacherApplication = typeof studentApplications.$inferSelect;
export type NewTeacherApplication = typeof studentApplications.$inferInsert;

export const teacherApplicationsToSubjects = pgTable(
  "teacher_applications_to_subjects",
  {
    teacherEmail: text("teacher_email").references(() => users.email, {
      onDelete: "cascade",
    }),
    subjectId: integer("subject_id").references(() => subjects.id, {
      onDelete: "cascade",
    }),
  },
  (table) => [primaryKey({ columns: [table.teacherEmail, table.subjectId] })],
);

export const adminApplications = pgTable("admin_applications", {
  adminEmail: text("admin_email")
    .references(() => users.email, {
      onDelete: "cascade",
    })
    .primaryKey(),
  organizationId: uuid("organization_id").references(() => organizations.id, {
    onDelete: "cascade",
  }),
  note: varchar("note", {
    length: 1023,
  }),
  isDeclined: boolean("is_declined").default(false),
});

export type AdminApplication = typeof adminApplications.$inferSelect;
export type NewAdminApplication = typeof adminApplications.$inferInsert;
