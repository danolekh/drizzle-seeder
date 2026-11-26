import { relations } from "drizzle-orm/_relations";
import { pgTable, text } from "drizzle-orm/pg-core";
import { users } from "./auth";

export const studentProfiles = pgTable("student_profile", {
  studentEmail: text("student_email")
    .primaryKey()
    .references(() => users.email, {
      onDelete: "cascade",
    }),
});

export type StudentProfile = typeof studentProfiles.$inferSelect;
export type NewStudentProfile = typeof studentProfiles.$inferInsert;

export const studentProfilesRelations = relations(
  studentProfiles,
  ({ one }) => ({
    user: one(users, {
      fields: [studentProfiles.studentEmail],
      references: [users.email],
    }),
  }),
);
