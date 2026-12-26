import "dotenv/config";
import { createHmac } from "crypto";

// The Vercel MongoDB Atlas integration names the variable MONGODB_URI.
if (!process.env.MONGO_URI?.trim() && process.env.MONGODB_URI?.trim()) {
  process.env.MONGO_URI = process.env.MONGODB_URI;
}

// Without its own JWT_SECRET_KEY, sign logins with a key derived from the private database
// connection string. Changing the database password then signs everyone out.
if (!process.env.JWT_SECRET_KEY?.trim() && process.env.MONGO_URI?.trim()) {
  process.env.JWT_SECRET_KEY = createHmac("sha256", process.env.MONGO_URI).update("stremefiy login token").digest("hex");
}

const isMissing = (name) => !process.env[name]?.trim();

// Responds 503 with the NAMES of any missing variables, instead of crashing or a vague 500.
export const requireEnv =
  (...names) =>
  (req, res, next) => {
    const missing = names.filter(isMissing);
    if (missing.length === 0) return next();

    const message = `Server is not configured. Missing environment variables: ${missing.join(", ")}`;
    console.error(message);
    res.status(503).json({ message });
  };
