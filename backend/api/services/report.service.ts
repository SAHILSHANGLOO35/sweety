import { db } from "../../src/prisma/db";

const { Reading } = db.orm.public;

export const getReportStats = async (
  userId: string,
  startDate: Date,
  endDate: Date,
) => {
  const result = await Reading.where({ userId })
    .with((q) => q.where((r) => r.date.gte(startDate)))
    .with((q) => q.where((r) => r.date.lt(endDate)))
    .aggregate((a) => ({
      totalReadings: a.count(),
      average: a.avg("value"),
      highest: a.max("value"),
      lowest: a.min("value"),
    }));

  return {
    totalReadings: result.totalReadings,
    highest: result.highest,
    lowest: result.highest,
    average: result.average === null ? null : Number(result.average.toFixed(2)),
  };
};

// Daily report
export const getDailyReport = async (userId: string, date: Date) => {
  const nextDay = new Date(date);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);

  return getReportStats(userId, date, nextDay);
};

// Current month report
export const getMonthlyReport = async (userId: string) => {
  const now = new Date();

  const startDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  );

  const endDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
  );

  return getReportStats(userId, startDate, endDate);
};

// Previous month report
export const getPreviousMonthReport = async (userId: string) => {
  const now = new Date();

  const startDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1),
  );

  const endDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  );

  return getReportStats(userId, startDate, endDate);
};
