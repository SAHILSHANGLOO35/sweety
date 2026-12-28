import express from "express";
import cors from "cors";
import { db } from "./src/prisma/db";
import { apiRouter } from "./api/routes";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

app.use("/api/v1", apiRouter);

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Sweety API is running!",
  });
});

// Database check
app.get("/db-check", async (_req, res) => {
  try {
    await db.connect({ url: process.env.DATABASE_URL! });

    res.status(200).json({
      success: true,
      message: "Database connected successfully!",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Start server only after database connection
async function startServer() {
  try {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
      throw new Error("DATABASE_URL is missing in environment variables.");
    }

    await db.connect({ url: databaseUrl });

    console.log("Database connected successfully!");

    const PORT = Number(process.env.PORT) || 8000;

    app.listen(PORT, () => {
      console.log(`Sweety API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start Sweety API:", error);
    process.exit(1);
  }
}

startServer();
