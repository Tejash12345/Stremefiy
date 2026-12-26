// Vercel Function entry: every /api/* request is rewritten here (see vercel.json).
// The Express app is exported without calling listen(); Vercel runs the server.
import app from "../backend/src/app.js";

export default app;
