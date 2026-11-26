import { relations } from "drizzle-orm/_relations";
import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  json,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
  vector,
} from "drizzle-orm/pg-core";

import { timestamps } from "../utils";
import { organizations } from "./organizations";

export const topics = pgTable(
  "topics",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    organizationId: uuid("organization_id").notNull(),
    name: varchar("name", { length: 512 }).notNull(),
    parentId: integer("parent_id").references((): AnyPgColumn => topics.id, {
      onDelete: "cascade",
    }),
    order: integer("order").notNull().default(1),
    courseId: integer("course_id").notNull(),

    description: text("description"),
    content: text("content"),
    contentEmbedding: vector("content_embedding", { dimensions: 768 }),
    contentEmbeddingOutOfDate: boolean("content_embedding_out_of_date")
      .default(true)
      .notNull(),

    deletedAt: timestamp("deleted_at", { mode: "string" }),

    resourceKey: text("resource_key"),
    pages: json("pages").$type<number[]>(),
    ...timestamps,
  },
  (table) => [
    index("topics_course_id_idx").on(table.courseId),
    index("topics_parent_id_idx").on(table.parentId),
    index("content_embedding_idx").using(
      "hnsw",
      table.contentEmbedding.op("vector_cosine_ops"),
    ),
  ],
);

export type Topic = typeof topics.$inferSelect;
export type NewTopic = typeof topics.$inferInsert;

export type TopicWithPath = Topic & {
  path: string;
};

export const incomingTopics = pgTable(
  "incoming_topics",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    orgId: uuid("organization_id"),
    name: varchar("name", { length: 512 }).notNull(),
    parentId: integer("parent_id").references(
      (): AnyPgColumn => incomingTopics.id,
      {
        onDelete: "cascade",
      },
    ),
    order: integer("order").notNull().default(1),
    courseId: integer("course_id").notNull(),
    level: varchar("level", { length: 10 }),
    description: text("description"),
    content: text("content"),

    resourceKey: text("resource_key"),
    pages: json("pages").$type<number[]>(),
    ...timestamps,
  },
  (table) => [index("incoming_topics_course_id_idx").on(table.courseId)],
);

export type IncomingTopic = typeof incomingTopics.$inferSelect;
export type NewIncomingTopic = typeof incomingTopics.$inferInsert;

export const topicsRelations = relations(topics, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [topics.organizationId],
    references: [organizations.id],
  }),
  subtopics: many(topics, { relationName: "subtopics" }),
  parent: one(topics, {
    fields: [topics.parentId],
    references: [topics.id],
    relationName: "subtopics",
  }),
}));
