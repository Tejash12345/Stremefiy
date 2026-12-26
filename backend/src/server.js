// Long-running server for local development and Render. Vercel uses api/index.js instead.
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

import app from "./app.js";
import { connectDB } from "./lib/db.js";

const PORT = process.env.PORT || 5001;
const distPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../frontend/dist");

if (process.env.NODE_ENV === "production") {
  app.use(express.static(distPath));

  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  // Not fatal: every API request retries the connection
  connectDB().catch((error) => console.error("Error in connecting to MongoDB:", error.message));
});
