import "dotenv/config";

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
