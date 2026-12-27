import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import useAuthUser from "./useAuthUser";
import useFriends, { friendsQuery } from "./useFriends";
import useStreamToken from "./useStreamToken";
import { useChatStore } from "../store/useChatStore";
import { getCallStatus, getFriendId, RING_MS } from "../lib/calls";

const PAGE_SIZE = 30; // the most Stream returns at once
const MAX_CHANNELS = 120;

const CHANGES = new Set([
  "message.new",
  "message.updated",
  "message.deleted",
  "message.read",
  "notification.message_new",
  "notification.added_to_channel",
  "notification.mark_read",
  "channel.deleted",
  "user.presence.changed",
  "user.updated",
  "connection.recovered",
]);

// Copies what the lists show out of the Stream client
const readClient = (client) => {
  const conversations = {};
  for (const channel of Object.values(client.activeChannels)) {
    const friendId = getFriendId(channel.id, client.userID);
    if (!friendId) continue;
    conversations[friendId] = {
      lastMessage: channel.state.latestMessages.at(-1),
      unread: channel.countUnread(),
    };
  }

  const presence = {};
  for (const user of Object.values(client.state.users)) {
    presence[user.id] = { online: Boolean(user.online), lastActive: user.last_active };
  }

  return { conversations, presence };
};

const loadChannels = async (client) => {
  const filter = { type: "messaging", members: { $in: [client.userID] } };
  const options = { limit: PAGE_SIZE, watch: true, state: true, presence: true };

  for (let offset = 0; offset < MAX_CHANNELS; offset += PAGE_SIZE) {
    const channels = await client.queryChannels(filter, { last_message_at: -1 }, { ...options, offset });
    if (channels.length < PAGE_SIZE) return;
  }
};

// Keeps one chat connection open while someone is signed in. It feeds the unread badges,
// the last messages, who is online, and incoming calls.
const useChatConnection = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  const member = authUser?.isOnboarded ? authUser : null;
  const memberId = member?._id;
  const { token, apiKey } = useStreamToken(member);
  const client = useChatStore((state) => state.client);
  const attempt = useChatStore((state) => state.attempt);

  // Only another person needs a new connection. A new friend or a changed profile must not interrupt
  // the chat, and the server passes profile changes on to Stream.
  const profile = useRef(null);
  useEffect(() => {
    profile.current = member;
  }, [member]);

  useEffect(() => {
    if (!memberId || !token || !apiKey) return;

    const store = useChatStore;
    let isStale = false;
    let chatClient;
    let ringTimeout;
    const finishedCalls = new Set();

    const refresh = () => !isStale && store.setState(readClient(chatClient));

    // Stream itself lets anyone write to anyone, so only friends of this app may ring.
    // Asks the server again before saying no: the friendship may be a minute old.
    const isFriend = async (userId) => {
      for (const staleTime of [Infinity, 0]) {
        const friends = await queryClient.fetchQuery({ ...friendsQuery, staleTime });
        if (friends.some((friend) => friend._id === userId)) return true;
      }
      return false;
    };

    const checkForCall = async (message) => {
      if (isStale || !message?.call) return;
      const { incomingCall } = store.getState();

      if (getCallStatus(message) !== "ringing") {
        finishedCalls.add(message.id);
        if (incomingCall?.messageId === message.id) store.setState({ incomingCall: null });
        return;
      }
      if (incomingCall?.messageId === message.id || getFriendId(message.call.id, memberId) !== message.user.id) return;
      if (!(await isFriend(message.user.id).catch(() => false)) || finishedCalls.has(message.id) || isStale) return;

      store.setState({ incomingCall: { messageId: message.id, callId: message.call.id, caller: message.user } });
      clearTimeout(ringTimeout);
      ringTimeout = setTimeout(() => store.setState({ incomingCall: null }), RING_MS);
    };

    const handleEvent = async (event) => {
      if (!CHANGES.has(event.type)) return;

      if (event.type === "notification.message_new" || event.type === "notification.added_to_channel") {
        // a chat that began after this page was opened: follow it from now on
        await chatClient
          .channel(event.channel.type, event.channel.id)
          .watch({ presence: true })
          .catch((error) => console.error("Error following a new chat:", error));
      }
      refresh();
      checkForCall(event.message);
    };

    const connect = async () => {
      const { StreamChat } = await import("stream-chat"); // large, so not part of the first load
      if (isStale) return;

      // Not the shared singleton: that one stays connected as the first user and rejects whoever logs in next.
      chatClient = new StreamChat(apiKey);
      const { fullName, profilePic } = profile.current;
      await chatClient.connectUser({ id: memberId, name: fullName, image: profilePic }, token);
      await loadChannels(chatClient);
      if (isStale) return;

      chatClient.on(handleEvent);
      store.setState({ client: chatClient, hasFailed: false });
      refresh();
      Object.values(chatClient.activeChannels).forEach((channel) => checkForCall(channel.state.latestMessages.at(-1)));
    };

    const connecting = connect().catch((error) => {
      if (isStale) return;
      console.error("Error connecting to chat:", error);
      store.setState({ hasFailed: true });
    });

    return () => {
      isStale = true;
      clearTimeout(ringTimeout);
      store.getState().resetChat();
      connecting
        .then(() => chatClient?.disconnectUser())
        .catch((error) => console.error("Error disconnecting chat:", error));
    };
  }, [memberId, token, apiKey, attempt, queryClient]);

  // The open connection sends its name and photo again whenever it reconnects. With the old ones it
  // would undo a profile change in Stream.
  const { fullName, profilePic } = member || {};
  useEffect(() => {
    if (!client || client.userID !== memberId) return;
    client.dispatchEvent({ type: "user.updated", user: { ...client.user, name: fullName, image: profilePic } });
  }, [client, memberId, fullName, profilePic]);

  // Friends without a chat yet are not part of any channel, so their presence is asked for separately
  const { friends } = useFriends({ enabled: Boolean(member) });
  const friendIds = friends.map((friend) => friend._id).join();

  useEffect(() => {
    if (!client || !friendIds) return;

    client
      .queryUsers({ id: { $in: friendIds.split(",").slice(0, 100) } }, {}, { presence: true, limit: 100 })
      .then(() => useChatStore.getState().client === client && useChatStore.setState(readClient(client)))
      .catch((error) => console.error("Error reading who is online:", error));
  }, [client, friendIds]);
};
export default useChatConnection;
