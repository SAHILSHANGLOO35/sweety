import { Router } from "express";

import { authRouter } from "./auth.routes";
import { userRouter } from "./user.routes";
import { readingRouter } from "./reading.routes";
import { reportRouter } from "./report.routes";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/readings", readingRouter);
apiRouter.use("/reports", reportRouter);
