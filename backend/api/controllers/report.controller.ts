import { z } from "zod";
import type { Request, Response } from "express";
import {
  getDailyReport,
  getMonthlyReport,
  getPreviousMonthReport,
} from "../services/report.service";

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");

function parseDate(value: string): Date | null {
  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
}

// GET /reports/daily?date=2026-12-29
export const dailyReport = async (req: Request, res: Response) => {
  try {
    const result = dateSchema.safeParse(req.query.date);

    if (!result.success) {
      return res.status(400).json({
        message: "Please provide a valid date in YYYY-MM-DD format",
      });
    }

    const date = parseDate(result.data);

    if (!date) {
      return res.status(400).json({
        message: "Invalid calendar date",
      });
    }

    const report = await getDailyReport(req.userId!, date);

    return res.status(200).json({
      date: result.data,
      report,
    });
  } catch (error) {
    console.error("Daily report error:", error);

    return res.status(500).json({
      message: "Failed to fetch daily report",
    });
  }
};

// GET /reports/monthly
export const monthlyReport = async (req: Request, res: Response) => {
  try {
    const report = await getMonthlyReport(req.userId!);

    return res.status(200).json({
      report,
    });
  } catch (error) {
    console.error("Monthly report error:", error);

    return res.status(500).json({
      message: "Failed to fetch monthly report",
    });
  }
};

// GET /reports/previous-month
export const previousMonthReport = async (req: Request, res: Response) => {
  try {
    const report = await getPreviousMonthReport(req.userId!);

    return res.status(200).json({
      report,
    });
  } catch (error) {
    console.error("Previous month report error:", error);

    return res.status(500).json({
      message: "Failed to fetch previous month report",
    });
  }
};
