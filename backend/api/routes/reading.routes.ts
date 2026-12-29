import { Router } from "express";
import {
  addReading,
  editReading,
  listReadings,
  removeReading,
} from "../controllers/reading.controller";
import { authMiddleware } from "../middleware/auth.middleware";

export const readingRouter = Router();

readingRouter.use(authMiddleware);

readingRouter.post("/", addReading);
readingRouter.get("/", listReadings);
readingRouter.patch("/:id", editReading);
readingRouter.delete("/:id", removeReading);
