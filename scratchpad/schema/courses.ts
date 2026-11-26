import { relations } from "drizzle-orm/_relations";
import {
  index,
  integer,
  pgTable,
  text,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { classesToCourses } from "./classes";
import { coursesToSubjects } from "./coursesToSubjects";

export const courses = pgTable(
  "courses",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity({
      startWith: 3000,
    }),

    organizationId: uuid("organization_id").notNull(),
    abbreviation: varchar("abbreviation", { length: 10 }).notNull(),

    name: varchar("name", { length: 512 }).notNull(),
    description: text("description"),
    topicResourceKey: text("topic_resource_key"),
    answerlinesPerMark: integer("answerlines_per_mark").default(1).notNull(),
  },
  (table) => [
    index("courses_name_idx").on(table.name),
    unique().on(table.organizationId, table.abbreviation),
  ],
);

export type Course = typeof courses.$inferSelect;
export type NewCourse = typeof courses.$inferInsert;

export const coursesRelations = relations(courses, ({ one, many }) => ({
  classesToCourses: many(classesToCourses),
  coursesToSubjects: many(coursesToSubjects),
}));
