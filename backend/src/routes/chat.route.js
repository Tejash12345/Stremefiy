import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireEnv } from "../lib/env.js";
import { declineCall, getStreamToken, registerFriend } from "../controllers/chat.controller.js";

const router = express.Router();

router.use(protectRoute, requireEnv("STEAM_API_KEY", "STEAM_API_SECRET"));

router.get("/token", getStreamToken);
router.post("/friends/:id", registerFriend);
router.post("/calls/:messageId/decline", declineCall);

export default router;
