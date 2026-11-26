import { relations } from "drizzle-orm/_relations";
import { integer, json, pgTable, text } from "drizzle-orm/pg-core";
import { timestamps } from "../utils";
import { uploadedFiles } from "./uploadedFiles";

export const questionResources = pgTable("question_resource", {
  metadata: json("metadata").default(null),
  fileKey: text("uploaded_file_key").primaryKey(),
  processingJobId: integer("processing_job_id"),
  ...timestamps,
});

export type QuestionResource = typeof questionResources.$inferSelect;
export type NewQuestionResource = typeof questionResources.$inferInsert;

export const questionResourcesRelations = relations(
  questionResources,
  ({ one, many }) => ({
    uploadedFiles: one(uploadedFiles, {
      fields: [questionResources.fileKey],
      references: [uploadedFiles.key],
    }),
  }),
);
