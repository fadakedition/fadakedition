import { integer, pgTable, serial, text } from 'drizzle-orm/pg-core'

export const creations = pgTable('creations', {
  id: serial().primaryKey(),
  title: text().notNull(),
  description: text().notNull(),
  category: text().notNull(),
  amount: integer().notNull(),
  currency: text().notNull(),
  image: text().notNull(),
  payment: text().notNull(),
})
