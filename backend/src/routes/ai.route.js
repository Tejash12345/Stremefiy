import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { helpWithLanguage } from "../controllers/ai.controller.js";

const router = express.Router();

router.post("/language", protectRoute, helpWithLanguage);

export default router;
