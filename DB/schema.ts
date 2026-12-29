import { defineRelations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

// Links are owned by a Clerk user; `userId` is the Clerk user id.
export const linksTable = pgTable(
  "links",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: varchar({ length: 255 }).notNull(),
    shortCode: varchar({ length: 32 }).notNull().unique(),
    originalUrl: text().notNull(),
    isActive: boolean().notNull().default(true),
    expiresAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("links_user_id_idx").on(table.userId)],
);

// One row per redirect, used for basic click analytics.
export const clicksTable = pgTable(
  "clicks",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    linkId: integer()
      .notNull()
      .references(() => linksTable.id, { onDelete: "cascade" }),
    clickedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    referrer: text(),
    userAgent: text(),
    country: varchar({ length: 2 }),
  },
  (table) => [index("clicks_link_id_idx").on(table.linkId)],
);

export const relations = defineRelations(
  { linksTable, clicksTable },
  (r) => ({
    linksTable: {
      clicks: r.many.clicksTable(),
    },
    clicksTable: {
      link: r.one.linksTable({
        from: r.clicksTable.linkId,
        to: r.linksTable.id,
      }),
    },
  }),
);

export type Link = typeof linksTable.$inferSelect;
export type NewLink = typeof linksTable.$inferInsert;
export type Click = typeof clicksTable.$inferSelect;
export type NewClick = typeof clicksTable.$inferInsert;