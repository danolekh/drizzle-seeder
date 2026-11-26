import { pgTable, serial, timestamp, varchar } from 'drizzle-orm/pg-core';

export const subscribers = pgTable('subscribers', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 128 }),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
});

export type Subscriber = typeof subscribers.$inferSelect;
