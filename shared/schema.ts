import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const contributors = pgTable("contributors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phoneNumber: varchar("phone_number", { length: 10 }).notNull(),
  address: text("address").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
}, (table) => ({
  phoneIdx: index("phone_idx").on(table.phoneNumber),
  nameIdx: index("name_idx").on(table.name),
}));

export const contributions = pgTable("contributions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contributorId: varchar("contributor_id").notNull().references(() => contributors.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  billNumber: varchar("bill_number").notNull().unique(),
  date: timestamp("date").default(sql`now()`).notNull(),
  year: integer("year").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
}, (table) => ({
  contributorIdx: index("contributor_idx").on(table.contributorId),
  yearIdx: index("year_idx").on(table.year),
  dateIdx: index("date_idx").on(table.date),
}));

export const contributorsRelations = relations(contributors, ({ many }) => ({
  contributions: many(contributions),
}));

export const contributionsRelations = relations(contributions, ({ one }) => ({
  contributor: one(contributors, {
    fields: [contributions.contributorId],
    references: [contributors.id],
  }),
}));

export const insertContributorSchema = createInsertSchema(contributors).omit({
  id: true,
  createdAt: true,
}).extend({
  phoneNumber: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian phone number"),
});

export const insertContributionSchema = createInsertSchema(contributions).omit({
  id: true,
  contributorId: true,
  billNumber: true,
  date: true,
  year: true,
  createdAt: true,
}).extend({
  amount: z.number().min(1, "Amount must be greater than 0"),
});

export type InsertContributor = z.infer<typeof insertContributorSchema>;
export type InsertContribution = z.infer<typeof insertContributionSchema>;
export type Contributor = typeof contributors.$inferSelect;
export type Contribution = typeof contributions.$inferSelect;

export type ContributorWithContributions = Contributor & {
  contributions: Contribution[];
  totalAmount: string;
  yearlyAmounts: Record<number, string>;
  lastDonationDate: string | null;
};
