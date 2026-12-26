import { StreamChat } from "stream-chat";
import "dotenv/config";

// Created on first use so that a missing key does not stop the whole API from starting.
export const getStreamClient = () => {
  const apiKey = process.env.STEAM_API_KEY;
  const apiSecret = process.env.STEAM_API_SECRET;

  if (!apiKey || !apiSecret) throw new Error("STEAM_API_KEY or STEAM_API_SECRET is missing");

  return StreamChat.getInstance(apiKey, apiSecret);
};

const toStreamUser = (user) => ({
  id: user._id.toString(),
  name: user.fullName,
  image: user.profilePic || "",
});

export const upsertStreamUsers = (...users) => getStreamClient().upsertUsers(users.map(toStreamUser));

// For profile changes: they are already saved here, so a Stream failure is logged and not returned.
export const syncStreamUser = async (user) => {
  try {
    await upsertStreamUsers(user);
  } catch (error) {
    console.log("Error updating Stream user:", error.message);
  }
};

export const generateStreamToken = (userId) => getStreamClient().createToken(userId.toString());
