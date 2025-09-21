import { contributors, contributions, type Contributor, type Contribution, type InsertContributor, type InsertContribution, type ContributorWithContributions } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  getContributor(id: string): Promise<Contributor | undefined>;
  getContributorByPhone(phoneNumber: string): Promise<Contributor | undefined>;
  createContributor(contributor: InsertContributor): Promise<Contributor>;
  updateContributor(id: string, contributor: Partial<InsertContributor>): Promise<Contributor>;
  
  createContribution(contribution: InsertContribution & { contributorId: string }): Promise<Contribution>;
  getContributions(limit?: number, offset?: number): Promise<Contribution[]>;
  getContributionsByContributor(contributorId: string): Promise<Contribution[]>;
  
  getContributorsWithHistory(limit?: number, offset?: number): Promise<ContributorWithContributions[]>;
  searchContributors(query: string): Promise<ContributorWithContributions[]>;
  
  getNextBillNumber(): Promise<string>;
  getTodayStats(): Promise<{ count: number; amount: string }>;
  getRecentContributions(limit?: number): Promise<(Contribution & { contributor: Contributor })[]>;
}

export class DatabaseStorage implements IStorage {
  async getContributor(id: string): Promise<Contributor | undefined> {
    const [contributor] = await db.select().from(contributors).where(eq(contributors.id, id));
    return contributor || undefined;
  }

  async getContributorByPhone(phoneNumber: string): Promise<Contributor | undefined> {
    const [contributor] = await db.select().from(contributors).where(eq(contributors.phoneNumber, phoneNumber));
    return contributor || undefined;
  }

  async createContributor(insertContributor: InsertContributor): Promise<Contributor> {
    const [contributor] = await db
      .insert(contributors)
      .values(insertContributor)
      .returning();
    return contributor;
  }

  async updateContributor(id: string, updates: Partial<InsertContributor>): Promise<Contributor> {
    const [contributor] = await db
      .update(contributors)
      .set(updates)
      .where(eq(contributors.id, id))
      .returning();
    return contributor;
  }

  async createContribution(contribution: InsertContribution & { contributorId: string }): Promise<Contribution> {
    const billNumber = await this.getNextBillNumber();
    const currentDate = new Date();
    const year = currentDate.getFullYear();

    const [newContribution] = await db
      .insert(contributions)
      .values({
        contributorId: contribution.contributorId,
        amount: contribution.amount.toString(),
        billNumber,
        date: currentDate,
        year,
      })
      .returning();
    return newContribution;
  }

  async getContributions(limit = 50, offset = 0): Promise<Contribution[]> {
    return await db
      .select()
      .from(contributions)
      .orderBy(desc(contributions.date))
      .limit(limit)
      .offset(offset);
  }

  async getContributionsByContributor(contributorId: string): Promise<Contribution[]> {
    return await db
      .select()
      .from(contributions)
      .where(eq(contributions.contributorId, contributorId))
      .orderBy(desc(contributions.date));
  }

  async getContributorsWithHistory(limit = 50, offset = 0): Promise<ContributorWithContributions[]> {
    const currentYear = new Date().getFullYear();
    const threeYearsAgo = currentYear - 2;

    const result = await db
      .select({
        contributor: contributors,
        contribution: contributions,
      })
      .from(contributors)
      .leftJoin(contributions, eq(contributors.id, contributions.contributorId))
      .where(
        and(
          sql`${contributions.year} >= ${threeYearsAgo}`,
          sql`${contributions.year} <= ${currentYear}`
        )
      )
      .orderBy(desc(contributors.createdAt));

    const contributorsMap = new Map<string, ContributorWithContributions>();

    for (const row of result) {
      const contributor = row.contributor;
      const contribution = row.contribution;

      if (!contributorsMap.has(contributor.id)) {
        contributorsMap.set(contributor.id, {
          ...contributor,
          contributions: [],
          totalAmount: "0",
          yearlyAmounts: {},
          lastDonationDate: null,
        });
      }

      const contributorData = contributorsMap.get(contributor.id)!;

      if (contribution) {
        contributorData.contributions.push(contribution);

        const year = contribution.year;
        if (!contributorData.yearlyAmounts[year]) {
          contributorData.yearlyAmounts[year] = "0";
        }
        contributorData.yearlyAmounts[year] = (
          parseFloat(contributorData.yearlyAmounts[year]) + parseFloat(contribution.amount)
        ).toFixed(2);

        contributorData.totalAmount = (
          parseFloat(contributorData.totalAmount) + parseFloat(contribution.amount)
        ).toFixed(2);

        if (!contributorData.lastDonationDate || contribution.date > new Date(contributorData.lastDonationDate)) {
          contributorData.lastDonationDate = contribution.date.toISOString();
        }
      }
    }

    return Array.from(contributorsMap.values())
      .slice(offset, offset + limit);
  }

  async searchContributors(query: string): Promise<ContributorWithContributions[]> {
    const searchQuery = `%${query}%`;
    const currentYear = new Date().getFullYear();
    const threeYearsAgo = currentYear - 2;

    const result = await db
      .select({
        contributor: contributors,
        contribution: contributions,
      })
      .from(contributors)
      .leftJoin(contributions, eq(contributors.id, contributions.contributorId))
      .where(
        and(
          sql`(${contributors.name} ILIKE ${searchQuery} OR ${contributors.phoneNumber} LIKE ${searchQuery})`,
          sql`${contributions.year} >= ${threeYearsAgo}`,
          sql`${contributions.year} <= ${currentYear}`
        )
      )
      .orderBy(desc(contributors.createdAt));

    const contributorsMap = new Map<string, ContributorWithContributions>();

    for (const row of result) {
      const contributor = row.contributor;
      const contribution = row.contribution;

      if (!contributorsMap.has(contributor.id)) {
        contributorsMap.set(contributor.id, {
          ...contributor,
          contributions: [],
          totalAmount: "0",
          yearlyAmounts: {},
          lastDonationDate: null,
        });
      }

      const contributorData = contributorsMap.get(contributor.id)!;

      if (contribution) {
        contributorData.contributions.push(contribution);

        const year = contribution.year;
        if (!contributorData.yearlyAmounts[year]) {
          contributorData.yearlyAmounts[year] = "0";
        }
        contributorData.yearlyAmounts[year] = (
          parseFloat(contributorData.yearlyAmounts[year]) + parseFloat(contribution.amount)
        ).toFixed(2);

        contributorData.totalAmount = (
          parseFloat(contributorData.totalAmount) + parseFloat(contribution.amount)
        ).toFixed(2);

        if (!contributorData.lastDonationDate || contribution.date > new Date(contributorData.lastDonationDate)) {
          contributorData.lastDonationDate = contribution.date.toISOString();
        }
      }
    }

    return Array.from(contributorsMap.values());
  }

  async getNextBillNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const [result] = await db
      .select({ count: sql<number>`count(*)` })
      .from(contributions)
      .where(eq(contributions.year, year));

    const nextNumber = (result.count + 1).toString().padStart(6, '0');
    return `BIL-${year}-${nextNumber}`;
  }

  async getTodayStats(): Promise<{ count: number; amount: string }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [result] = await db
      .select({
        count: sql<number>`count(*)`,
        total: sql<string>`COALESCE(sum(${contributions.amount}), 0)`,
      })
      .from(contributions)
      .where(
        and(
          gte(contributions.date, today),
          lte(contributions.date, tomorrow)
        )
      );

    return {
      count: result.count,
      amount: parseFloat(result.total).toFixed(2),
    };
  }

  async getRecentContributions(limit = 10): Promise<(Contribution & { contributor: Contributor })[]> {
    const result = await db
      .select()
      .from(contributions)
      .leftJoin(contributors, eq(contributions.contributorId, contributors.id))
      .orderBy(desc(contributions.date))
      .limit(limit);

    return result.map(row => ({
      ...row.contributions,
      contributor: row.contributors!,
    }));
  }
}

export const storage = new DatabaseStorage();
