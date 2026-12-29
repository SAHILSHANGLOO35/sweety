import { z } from "zod";
import { db } from "../../src/prisma/db";
import type { Request, Response } from "express";

const { Reading } = db.orm.public;

const slotSchema = z.enum([
  "MORNING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
]);

const readingSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slot: slotSchema,
  value: z.number().int().positive(),
});

const updateSchema = z
  .object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    slot: slotSchema.optional(),
    value: z.number().int().positive().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "Provide at least one field to update",
  );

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

export const addReading = async (req: Request, res: Response) => {
  try {
    const result = readingSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid reading details",
        errors: z.flattenError(result.error).fieldErrors,
      });
    }

    const { date, slot, value } = result.data;

    const parsedDate = parseDate(date);

    if (!parsedDate) {
      return res.status(400).json({
        message: "Invalid date",
      });
    }

    const reading = await Reading.create({
      userId: req.userId!,
      date: parsedDate,
      slot,
      value,
    });

    return res.status(200).json({
      success: true,
      message: "Reading added successflly",
      reading,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "A reading already exists for this date and slot",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const listReadings = async (req: Request, res: Response) => {
  try {
    const readings = await Reading.where({ userId: req.userId! })
      .orderBy((d) => d.date.desc())
      .all();

    return res.status(200).json({
      success: true,
      readings,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const editReading = async (req: Request, res: Response) => {
  try {
    const result = updateSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid update details",
        errors: z.flattenError(result.error).fieldErrors,
      });
    }

    const { date: dateInput, slot, value } = result.data;

    let date: Date | undefined;

    if (dateInput) {
      const parsedDate = parseDate(dateInput);

      if (!parsedDate) {
        return res.status(400).json({
          message: "Invalid date",
        });
      }

      date = parsedDate;
    }

    const { id } = req.params;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid reading ID",
      });
    }

    const reading = await Reading.where({ id, userId: req.userId! }).first();

    if (!reading) {
      return res.status(404).json({
        message: "Reading not found",
      });
    }

    const updateData = {
      ...(date !== undefined && { date }),
      ...(slot !== undefined && { slot }),
      ...(value !== undefined && { value }),
    };

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "Provide at least one field to update",
      });
    }

    const updatedReading = await Reading.where({
      id,
      userId: req.userId!,
    }).updateFirst(updateData);

    return res.status(200).json({
      success: true,
      message: "Reading updated successfully",
      reading: updatedReading,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "A reading already exists for this date and slot",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const removeReading = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid reading ID",
      });
    }

    const deletedReading = await Reading.where({
      id,
      userId: req.userId!,
    }).deleteFirst();

    if (!deletedReading) {
      return res.status(404).json({
        message: "Reading not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reading deleted successfully",
      reading: deletedReading,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
