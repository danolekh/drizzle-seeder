import { boolean, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { organizations } from './organizations';

export const organizationDemo = pgTable('organization_demo', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email'),
  organizationId: uuid('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  secretId: text('secret_id'),
  isValid: boolean('is_valid').notNull().default(true),
});

export type OrganizationDemo = typeof organizationDemo.$inferSelect;
export type NewOrganizationDemo = typeof organizationDemo.$inferInsert;
