import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireEnv } from "../lib/env.js";
import { getStreamToken } from "../controllers/chat.controller.js";

const router = express.Router();

router.get("/token", protectRoute, requireEnv("STEAM_API_KEY", "STEAM_API_SECRET"), getStreamToken);

export default router;
