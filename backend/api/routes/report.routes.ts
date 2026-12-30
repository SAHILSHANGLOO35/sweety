import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import {
  dailyReport,
  monthlyReport,
  previousMonthReport,
} from "../controllers/report.controller";

export const reportRouter = Router();

reportRouter.use(authMiddleware);

reportRouter.get("/daily", dailyReport);
reportRouter.get("/monthly", monthlyReport);
reportRouter.get("/previous-month", previousMonthReport);
