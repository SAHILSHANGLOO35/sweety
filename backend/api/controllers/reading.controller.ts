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

const glucoseValueSchema = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) {
      return undefined;
    }

    return Number(value);
  },
  z
    .number({ error: "Please enter a glucose value." })
    .int("Value must be between 40 and 600 mg/dl.")
    .min(40, "Value must be between 40 and 600 mg/dl.")
    .max(600, "Value must be between 40 and 600 mg/dl."),
);

const readingSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  slot: slotSchema,
  value: glucoseValueSchema,
});

const updateSchema = z
  .object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date")
      .optional(),
    slot: slotSchema.optional(),
    value: glucoseValueSchema.optional(),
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

function isFutureDate(value: string): boolean {
  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  return value > today;
}

function getSlotName(slot: string): string {
  const names: Record<string, string> = {
    MORNING: "Morning",
    AFTER_BREAKFAST: "After breakfast",
    AFTER_LUNCH: "After lunch",
    AFTER_DINNER: "After dinner",
  };

  return names[slot] ?? slot;
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export const addReading = async (req: Request, res: Response) => {
  try {
    const result = readingSchema.safeParse(req.body);

    if (!result.success) {
      const errors = z.flattenError(result.error).fieldErrors;

      return res.status(400).json({
        message:
          errors.value?.[0] ??
          errors.date?.[0] ??
          errors.slot?.[0] ??
          "Invalid reading details",
        errors,
      });
    }

    const { date, slot, value } = result.data;

    const parsedDate = parseDate(date);

    if (!parsedDate) {
      return res.status(400).json({
        message: "Invalid date.",
      });
    }

    if (isFutureDate(date)) {
      return res.status(400).json({
        message: "Date cannot be in the future.",
      });
    }

    const existingReadings = await Reading.where({
      userId: req.userId!,
      date: parsedDate,
    }).all();

    if (existingReadings.length >= 4) {
      return res.status(400).json({
        message: "You can add only 4 readings per day.",
      });
    }

    const duplicate = existingReadings.some((reading) => reading.slot === slot);

    if (duplicate) {
      return res.status(409).json({
        message: `You already have an ${getSlotName(slot)} reading for this date.`,
      });
    }

    const reading = await Reading.create({
      userId: req.userId!,
      date: parsedDate,
      slot,
      value,
    });

    return res.status(201).json({
      success: true,
      message: "Reading added successfully",
      reading,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return res.status(409).json({
        message: `You already have an ${getSlotName(req.body.slot)} reading for this date.`,
      });
    }

    console.error("Add reading error:", error);

    return res.status(500).json({
      message: "Failed to add reading. Please try again.",
    });
  }
};

export const listReadings = async (req: Request, res: Response) => {
  try {
    const readings = await Reading.where({
      userId: req.userId!,
    })
      .orderBy((d) => d.date.desc())
      .all();

    return res.status(200).json({
      success: true,
      readings,
    });
  } catch (error) {
    console.error("List readings error:", error);

    return res.status(500).json({
      message: "Failed to fetch readings.",
    });
  }
};

export const editReading = async (req: Request, res: Response) => {
  try {
    const result = updateSchema.safeParse(req.body);

    if (!result.success) {
      const errors = z.flattenError(result.error).fieldErrors;

      return res.status(400).json({
        message:
          errors.value?.[0] ??
          errors.date?.[0] ??
          errors.slot?.[0] ??
          "Invalid update details",
        errors,
      });
    }

    const { date: dateInput, slot, value } = result.data;

    const { id } = req.params;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid reading ID",
      });
    }

    const existingReading = await Reading.where({
      id,
      userId: req.userId!,
    }).first();

    if (!existingReading) {
      return res.status(404).json({
        message: "Reading not found",
      });
    }

    let date = existingReading.date;

    if (dateInput) {
      const parsedDate = parseDate(dateInput);

      if (!parsedDate) {
        return res.status(400).json({
          message: "Invalid date.",
        });
      }

      if (isFutureDate(dateInput)) {
        return res.status(400).json({
          message: "Date cannot be in the future.",
        });
      }

      date = parsedDate;
    }

    const targetSlot = slot ?? existingReading.slot;

    const readingsOnDate = await Reading.where({
      userId: req.userId!,
      date,
    }).all();

    const duplicate = readingsOnDate.some(
      (reading) => reading.id !== id && reading.slot === targetSlot,
    );

    if (duplicate) {
      return res.status(409).json({
        message: `You already have an ${getSlotName(targetSlot)} reading for this date.`,
      });
    }

    const otherReadings = readingsOnDate.filter((reading) => reading.id !== id);

    if (otherReadings.length >= 4) {
      return res.status(400).json({
        message: "You can add only 4 readings per day.",
      });
    }

    const updateData = {
      ...(dateInput !== undefined && { date }),
      ...(slot !== undefined && { slot }),
      ...(value !== undefined && { value }),
    };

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
    if (isUniqueConstraintError(error)) {
      return res.status(409).json({
        message: "A reading already exists for this date and slot.",
      });
    }

    console.error("Edit reading error:", error);

    return res.status(500).json({
      message: "Failed to update reading. Please try again.",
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
    console.error("Delete reading error:", error);

    return res.status(500).json({
      message: "Failed to delete reading. Please try again.",
    });
  }
};
