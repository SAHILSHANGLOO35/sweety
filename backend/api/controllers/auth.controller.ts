import type { Request, Response } from "express";
import { z } from "zod";
import { db } from "../../src/prisma/db";
import { comparePassword, hashPassword } from "../utils/password";
import { generateToken } from "../utils/jwt";

const { User } = db.orm.public;

export const signupSchema = z
  .object({
    name: z.string().trim().min(2).max(40),
    email: z.string().trim().pipe(z.email()),
    password: z.string().min(8).max(72),
  })
  .strict();

export const signinSchema = z
  .object({
    email: z.string().trim().pipe(z.email()),
    password: z.string().min(1).max(72),
  })
  .strict();

export const signup = async (req: Request, res: Response) => {
  try {
    const result = signupSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid signup details",
        errors: z.flattenError(result.error).fieldErrors,
      });
    }

    const { name, email, password } = result.data;

    const existingUser = await User.where({
      email,
    }).first();

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const passwordHash = await hashPassword(password);

    const createdUser = await User.create({
      name,
      email,
      password: passwordHash,
    });

    const user = await User.where({ id: createdUser.id })
      .select("id", "name", "email", "createdAt")
      .first();

    const token = generateToken(createdUser.id);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_EXISTS") {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const signin = async (req: Request, res: Response) => {
  try {
    const result = signinSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid signin details",
        errors: z.flattenError(result.error).fieldErrors,
      });
    }

    const { email, password } = result.data;

    const user = await User.where({ email }).first();

    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isValid = await comparePassword(password, user.password);

    if (!isValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user.id);

    return res.status(200).json({
      success: true,
      message: "Signed in successfuly",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_CREDENTIALS") {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
