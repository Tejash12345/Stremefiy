import { create } from "zustand";

const emptyChat = {
  client: null, // the connected Stream client, shared by every page
  hasFailed: false,
  conversations: {}, // by friend id: { lastMessage, unread }
  presence: {}, // by user id: { online, lastActive }
  incomingCall: null, // { messageId, callId, caller }
};

export const useChatStore = create((set) => ({
  ...emptyChat,
  attempt: 0,
  retry: () => set((state) => ({ attempt: state.attempt + 1, hasFailed: false })),
  resetChat: () => set(emptyChat),
}));

export const selectUnreadTotal = (state) =>
  Object.values(state.conversations).reduce((total, { unread }) => total + unread, 0);
