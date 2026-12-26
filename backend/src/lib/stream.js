import { StreamChat } from "stream-chat";
import "dotenv/config";

// Created on first use so that a missing key does not stop the whole API from starting.
const getStreamClient = () => {
  const apiKey = process.env.STEAM_API_KEY;
  const apiSecret = process.env.STEAM_API_SECRET;

  if (!apiKey || !apiSecret) throw new Error("STEAM_API_KEY or STEAM_API_SECRET is missing");

  return StreamChat.getInstance(apiKey, apiSecret);
};

export const upsertStreamUser = async (userData) => {
  await getStreamClient().upsertUsers([userData]);
  return userData;
};

export const generateStreamToken = (userId) => getStreamClient().createToken(userId.toString());
