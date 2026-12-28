import type { Request, Response } from "express";
import { db } from "../../src/prisma/db";

const { User } = db.orm.public;

export const getMe = async (req: Request, res: Response) => {
  try {
    const existingUser = await User.where({ id: req.userId! }).first();

    if (!existingUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const user = await User.where({ id: existingUser?.id })
      .select("id", "email", "name", "createdAt")
      .first();

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
