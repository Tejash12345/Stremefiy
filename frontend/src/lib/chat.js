import { registerFriendInChat } from "./api";
import { getChannelId } from "./calls";

// The chat with a friend, on the shared connection
export const openFriendChannel = async (client, friendId) => {
  const members = [client.userID, friendId];
  const channel = client.channel("messaging", getChannelId(...members), { members });
  if (channel.initialized) return channel;

  try {
    await channel.watch({ presence: true });
  } catch {
    // most often Stream does not know the friend yet
    await registerFriendInChat(friendId);
    await channel.watch({ presence: true });
  }
  return channel;
};
