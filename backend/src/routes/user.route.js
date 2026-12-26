import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  acceptFriendRequest,
  deleteFriendRequest,
  getFriendRequests,
  getMyFriends,
  getOutgoingFriendReqs,
  getPartners,
  getRecommendedUsers,
  sendFriendRequest,
} from "../controllers/user.controller.js";
import { getPhoto, removeMyPhoto, updateMyProfile, uploadMyPhoto } from "../controllers/profile.controller.js";

const router = express.Router();

// apply auth middleware to all routes
router.use(protectRoute);

router.get("/", getRecommendedUsers);
router.get("/partners", getPartners);
router.get("/friends", getMyFriends);

router.put("/me", updateMyProfile);
router.put("/me/photo", uploadMyPhoto);
router.delete("/me/photo", removeMyPhoto);
router.get("/:id/photo", getPhoto);

router.post("/friend-request/:id", sendFriendRequest);
router.put("/friend-request/:id/accept", acceptFriendRequest);
router.delete("/friend-request/:id", deleteFriendRequest);

router.get("/friend-requests", getFriendRequests);
router.get("/outgoing-friend-requests", getOutgoingFriendReqs);

export default router;
