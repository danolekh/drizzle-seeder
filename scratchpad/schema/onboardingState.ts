import { relations } from "drizzle-orm/_relations";
import {
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { classes } from "./classes";
import { organizations } from "./organizations";
import { subjects } from "./subjects";

const userRoleEnum = pgEnum("user_role", [
  "SUPER-MANAGER",
  "MANAGER",
  "SUPER-ADMIN",
  "ADMIN",
  "TEACHER",
  "STUDENT",
]);

export const onboardingStates = pgTable(
  "onboarding_state",
  {
    userEmail: text("user_email").notNull(),
    organizationId: uuid("organization_id")
      .references(() => organizations.id, {
        onDelete: "cascade",
      })
      .notNull(),
    chosenRole: userRoleEnum("chosen_role"),
    matchedRole: userRoleEnum("matched_role"),
  },
  (table) => [
    uniqueIndex("onboarding_state_unique_idx").on(
      table.userEmail,
      table.organizationId,
    ),
  ],
);

export type OnboardingState = typeof onboardingStates.$inferSelect;
export type NewOnboardingState = typeof onboardingStates.$inferInsert;

export const onboardingStateRelations = relations(
  onboardingStates,
  ({ one, many }) => ({
    user: one(users, {
      fields: [onboardingStates.userEmail],
      references: [users.email],
    }),
    organization: one(organizations, {
      fields: [onboardingStates.organizationId],
      references: [organizations.id],
    }),
    onboardingStatesToSubjects: many(onboardingStatesToSubjects),
    onboardingStatesToClasses: many(onboardingStatesToClasses),
  }),
);

export const onboardingStatesToSubjects = pgTable(
  "onboarding_states_to_subjects",
  {
    onboardingUserEmail: text("onboarding_user_email").notNull(),
    chosenSubjectId: integer("chosen_subject_id").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.onboardingUserEmail, table.chosenSubjectId] }),
  ],
);

export const onboardingStatesToSubjectsRelations = relations(
  onboardingStatesToSubjects,
  ({ one }) => ({
    onboardingState: one(onboardingStates, {
      fields: [onboardingStatesToSubjects.onboardingUserEmail],
      references: [onboardingStates.userEmail],
    }),
    chosenSubject: one(subjects, {
      fields: [onboardingStatesToSubjects.chosenSubjectId],
      references: [subjects.id],
    }),
  }),
);

export const onboardingStatesToClasses = pgTable(
  "onboarding_states_to_classes",
  {
    onboardingUserEmail: text("onboarding_user_email").notNull(),
    chosenClassId: integer("chosen_class_id")
      .references(() => classes.id, {
        onDelete: "cascade",
      })
      .notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.onboardingUserEmail, table.chosenClassId] }),
  ],
);

export const onboardingStatesToClassesRelations = relations(
  onboardingStatesToClasses,
  ({ one }) => ({
    onboardingState: one(onboardingStates, {
      fields: [onboardingStatesToClasses.onboardingUserEmail],
      references: [onboardingStates.userEmail],
    }),
    chosenClass: one(classes, {
      fields: [onboardingStatesToClasses.chosenClassId],
      references: [classes.id],
    }),
  }),
);
