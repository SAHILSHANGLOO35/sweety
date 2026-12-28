import { Router } from "express";
import { authRouter } from "./auth.routes";
import { authMiddleware } from "../middleware/auth.middleware";
import { getMe } from "../controllers/user.controller";

export const userRouter = Router();

authRouter.get("/me", authMiddleware, getMe);
