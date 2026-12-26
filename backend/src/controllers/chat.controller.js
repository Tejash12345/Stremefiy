import mongoose from "mongoose";
import { isAiEnabled } from "../lib/ai.js";
import { generateStreamToken, getStreamClient, upsertStreamUsers } from "../lib/stream.js";
import User from "../models/User.js";

export async function getStreamToken(req, res) {
  try {
    const token = generateStreamToken(req.user.id);

    res.status(200).json({
      token,
      apiKey: process.env.STEAM_API_KEY, // public; the client needs the one this token was signed for
      isAiEnabled: isAiEnabled(),
    });
  } catch (error) {
    console.log("Error in getStreamToken controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// Stream refuses a chat with someone it does not know yet, which happens to an account whose
// Stream copy could not be created at sign-up. The chat page calls this and tries again.
export async function registerFriend(req, res) {
  try {
    const { id: friendId } = req.params;
    const isFriend = mongoose.isValidObjectId(friendId) && req.user.friends.includes(friendId);
    const friend = isFriend && (await User.findById(friendId));
    if (!friend) return res.status(404).json({ message: "Friend not found" });

    await upsertStreamUsers(req.user, friend);
    res.status(200).json({ success: true });
  } catch (error) {
    console.log("Error in registerFriend controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// A call rings through a chat message that only its sender may edit, so the person who
// declines asks the server to mark it.
export async function declineCall(req, res) {
  try {
    const client = getStreamClient();
    const myId = req.user.id;

    let message;
    try {
      ({ message } = await client.getMessage(req.params.messageId));
    } catch (error) {
      if (error.status !== 404) throw error;
    }

    const isForMe = message?.call && message.user.id !== myId && message.cid.split(/[:-]/).includes(myId);
    if (!isForMe) return res.status(404).json({ message: "Call not found" });

    if (message.call.status === "ringing") {
      await client.partialUpdateMessage(message.id, { set: { call: { ...message.call, status: "declined" } } }, myId);
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.log("Error in declineCall controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
