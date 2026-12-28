import express from "express";
import cors from "cors";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    message: "Sweety API is running!",
  });
});

app.listen(process.env.PORT, () => {
  console.log(`Server is running on PORT: ${process.env.PORT}`);
});
