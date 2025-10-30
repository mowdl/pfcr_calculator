import { integer, pgTable, timestamp } from "drizzle-orm/pg-core";

export const testTable = pgTable("test_table", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  number: integer().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
});
