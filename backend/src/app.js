import express from "express";
import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import chatRoutes from "./routes/chat.route.js";
import aiRoutes from "./routes/ai.route.js";

import { requireDB } from "./lib/db.js";
import { requireEnv } from "./lib/env.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true, // allow frontend to send cookies
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api", requireEnv("MONGO_URI", "JWT_SECRET_KEY"), requireDB);

app.get("/api/health", (req, res) => res.status(200).json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/ai", aiRoutes);

app.use("/api", (req, res) => res.status(404).json({ message: "Not found" }));

// Malformed or oversized JSON, and anything a controller did not handle
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  const status = err.status || 500;
  if (status >= 500) console.error("Unhandled error:", err);
  res.status(status).json({ message: status < 500 ? "Invalid request" : "Internal Server Error" });
});

export default app;
