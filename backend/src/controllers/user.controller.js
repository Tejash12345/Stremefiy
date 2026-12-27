import mongoose from "mongoose";
import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";

export async function getRecommendedUsers(req, res) {
  try {
    const currentUserId = req.user.id;
    const currentUser = req.user;

    const recommendedUsers = await User.find({
      $and: [
        { _id: { $ne: currentUserId } }, //exclude current user
        { _id: { $nin: currentUser.friends } }, // exclude current user's friends
        { isOnboarded: true },
      ],
    }).select("fullName profilePic bio nativeLanguage learningLanguage location");
    res.status(200).json(recommendedUsers);
  } catch (error) {
    console.error("Error in getRecommendedUsers controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

const PARTNERS_PER_PAGE = 12;

// Finds "Lucía" when someone types "lucia". Only for Latin letters: elsewhere, for example in Hindi,
// the marks are vowels, and without them a name no longer matches itself.
const LETTER_VARIANTS = { a: "aáàâäãåā", c: "cç", e: "eéèêëē", i: "iíìîïīıİ", n: "nñ", o: "oóòôöõōø", s: "sşš", u: "uúùûüū", y: "yýÿ" };
const toSearchPattern = (text) =>
  text
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\p{Script=Latin}\p{M}*/gu, (letter) => {
      const typed = letter.normalize("NFC"); // may not be in the list, like "ž"
      const plain = letter.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
      const variants = Object.values(LETTER_VARIANTS).find((list) => list.includes(plain)) || plain;
      // Never two ways to match the same letter: long searches would take the database seconds
      return [...typed].length === 1 ? `[${variants}${typed}]` : `(?:[${variants}]|${typed})`;
    });

// People to practise with, best match first. "mutual": each speaks what the other learns.
export async function getPartners(req, res) {
  try {
    const me = req.user;
    const { q, speaks, learning, match } = req.query;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const conditions = [{ _id: { $nin: [me._id, ...me.friends] } }, { isOnboarded: true }];
    if (typeof speaks === "string" && speaks) conditions.push({ nativeLanguage: speaks });
    if (typeof learning === "string" && learning) conditions.push({ learningLanguage: learning });
    if (match === "good") conditions.push({ nativeLanguage: me.learningLanguage });
    if (typeof q === "string" && q.trim()) {
      const pattern = { $regex: toSearchPattern(q.trim().slice(0, 60)), $options: "i" };
      conditions.push({
        $or: ["fullName", "location", "nativeLanguage", "learningLanguage"].map((field) => ({ [field]: pattern })),
      });
    }
    const filter = { $and: conditions };

    const [total, users] = await Promise.all([
      User.countDocuments(filter),
      User.aggregate([
        { $match: filter },
        {
          $addFields: {
            score: {
              $add: [
                { $cond: [{ $eq: ["$nativeLanguage", { $literal: me.learningLanguage }] }, 2, 0] },
                { $cond: [{ $eq: ["$learningLanguage", { $literal: me.nativeLanguage }] }, 1, 0] },
              ],
            },
          },
        },
        { $sort: { score: -1, createdAt: -1, _id: -1 } },
        { $skip: (page - 1) * PARTNERS_PER_PAGE },
        { $limit: PARTNERS_PER_PAGE },
        {
          $project: {
            fullName: 1,
            profilePic: 1,
            bio: 1,
            nativeLanguage: 1,
            learningLanguage: 1,
            location: 1,
            match: { $arrayElemAt: [[null, "learns", "speaks", "mutual"], "$score"] },
          },
        },
      ]),
    ]);

    const ids = users.map((user) => user._id);
    const requests = await FriendRequest.find({
      status: "pending",
      $or: [
        { sender: me._id, recipient: { $in: ids } },
        { sender: { $in: ids }, recipient: me._id },
      ],
    });

    const partners = users.map((user) => {
      const request = requests.find((r) => r.sender.equals(user._id) || r.recipient.equals(user._id));
      return {
        ...user,
        request: request ? { _id: request._id, isMine: request.sender.equals(me._id) } : null,
      };
    });

    res.status(200).json({ partners, total, page, pages: Math.ceil(total / PARTNERS_PER_PAGE) });
  } catch (error) {
    console.error("Error in getPartners controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getMyFriends(req, res) {
  try {
    const user = await User.findById(req.user.id)
      .select("friends")
      .populate("friends", "fullName profilePic nativeLanguage learningLanguage");

    res.status(200).json(user.friends);
  } catch (error) {
    console.error("Error in getMyFriends controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function sendFriendRequest(req, res) {
  try {
    const myId = req.user.id;
    const { id: recipientId } = req.params;

    // prevent sending req to yourself
    if (myId === recipientId) {
      return res.status(400).json({ message: "You can't send friend request to yourself" });
    }

    if (!mongoose.isValidObjectId(recipientId)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: "Recipient not found" });
    }

    // check if user is already friends
    if (recipient.friends.includes(myId)) {
      return res.status(400).json({ message: "You are already friends with this user" });
    }

    // check if a req already exists
    const existingRequest = await FriendRequest.findOne({
      $or: [
        { sender: myId, recipient: recipientId },
        { sender: recipientId, recipient: myId },
      ],
    });

    if (existingRequest) {
      return res
        .status(400)
        .json({ message: "A friend request already exists between you and this user" });
    }

    const friendRequest = await FriendRequest.create({
      sender: myId,
      recipient: recipientId,
    });

    res.status(201).json(friendRequest);
  } catch (error) {
    console.error("Error in sendFriendRequest controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function acceptFriendRequest(req, res) {
  try {
    const { id: requestId } = req.params;

    if (!mongoose.isValidObjectId(requestId)) {
      return res.status(400).json({ message: "Invalid friend request id" });
    }

    const friendRequest = await FriendRequest.findById(requestId);

    if (!friendRequest) {
      return res.status(404).json({ message: "Friend request not found" });
    }

    // Verify the current user is the recipient
    if (friendRequest.recipient.toString() !== req.user.id) {
      return res.status(403).json({ message: "You are not authorized to accept this request" });
    }

    friendRequest.status = "accepted";
    await friendRequest.save();

    // add each user to the other's friends array
    // $addToSet: adds elements to an array only if they do not already exist.
    await User.findByIdAndUpdate(friendRequest.sender, {
      $addToSet: { friends: friendRequest.recipient },
    });

    await User.findByIdAndUpdate(friendRequest.recipient, {
      $addToSet: { friends: friendRequest.sender },
    });

    res.status(200).json({ message: "Friend request accepted" });
  } catch (error) {
    console.log("Error in acceptFriendRequest controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// The recipient declines, or the sender takes the request back
export async function deleteFriendRequest(req, res) {
  try {
    const { id: requestId } = req.params;

    if (!mongoose.isValidObjectId(requestId)) {
      return res.status(400).json({ message: "Invalid friend request id" });
    }

    const { deletedCount } = await FriendRequest.deleteOne({
      _id: requestId,
      status: "pending",
      $or: [{ sender: req.user._id }, { recipient: req.user._id }],
    });

    if (deletedCount === 0) {
      return res.status(404).json({ message: "This request is no longer pending" });
    }

    res.status(200).json({ message: "Friend request removed" });
  } catch (error) {
    console.error("Error in deleteFriendRequest controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getFriendRequests(req, res) {
  try {
    const incomingReqs = await FriendRequest.find({
      recipient: req.user.id,
      status: "pending",
    }).populate("sender", "fullName profilePic nativeLanguage learningLanguage");

    const acceptedReqs = await FriendRequest.find({
      sender: req.user.id,
      status: "accepted",
    }).populate("recipient", "fullName profilePic");

    res.status(200).json({
      // populate gives null when that account was deleted
      incomingReqs: incomingReqs.filter((request) => request.sender),
      acceptedReqs: acceptedReqs.filter((request) => request.recipient),
    });
  } catch (error) {
    console.log("Error in getPendingFriendRequests controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getOutgoingFriendReqs(req, res) {
  try {
    const outgoingRequests = await FriendRequest.find({
      sender: req.user.id,
      status: "pending",
    }).populate("recipient", "fullName profilePic nativeLanguage learningLanguage");

    res.status(200).json(outgoingRequests.filter((request) => request.recipient));
  } catch (error) {
    console.log("Error in getOutgoingFriendReqs controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
