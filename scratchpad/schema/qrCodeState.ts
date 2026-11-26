import { integer, json, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const qrCodeState = pgTable('qr_code_state', {
  id: text('id').primaryKey(),
  practiceSessionId: integer('practice_sesion_id')
    .notNull(),
  questionId: integer('question_id').notNull(),
  answerPath: text('answer_path').notNull(),
  imagesAnswer:
    json('images_answer').$type<
      ReadonlyArray<{ title: string; key: string }>
    >(),
  expiresAt: timestamp('expires_at', {
    withTimezone: true,
    mode: 'string',
  }).notNull(),
});

export type QrCodeState = typeof qrCodeState.$inferSelect;
export type NewQrCodeState = typeof qrCodeState.$inferInsert;
