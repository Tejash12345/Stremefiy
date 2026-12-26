import { useCallback, useEffect, useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { openFriendChannel } from "../lib/chat";
import { RING_MS } from "../lib/calls";

// Rings a friend through a chat message and keeps that message up to date: answered, no answer,
// or how long the call was. See lib/calls.js.
const useOutgoingCall = ({ callId, friendId, hasCompany }) => {
  const client = useChatStore((state) => state.client);
  const [status, setStatus] = useState(null); // null: nobody was called from this page
  const ring = useRef(null); // { client, messageId, status, answeredAt, aloneSince }
  const hasLeft = useRef(false);

  const report = useCallback(
    (newStatus, details) => {
      ring.current.status = newStatus;
      setStatus(newStatus);
      ring.current.client
        .partialUpdateMessage(ring.current.messageId, { set: { call: { id: callId, status: newStatus, ...details } } })
        .catch((error) => console.error("Error updating the call message:", error));
    },
    [callId]
  );

  const finish = useCallback(() => {
    if (ring.current?.status === "ringing") report("missed");
    if (ring.current?.status === "answered") {
      const endedAt = ring.current.aloneSince || Date.now();
      report("ended", { seconds: Math.round((endedAt - ring.current.answeredAt) / 1000) });
    }
  }, [report]);

  const startRinging = async () => {
    if (!client) throw new Error("Chat is not connected");

    const channel = await openFriendChannel(client, friendId);
    const { message } = await channel.sendMessage(
      {
        text: `I've started a video call. Join me here: ${window.location.origin}/call/${callId}`,
        call: { id: callId, status: "ringing" },
      },
      { skip_enrich_url: true }
    );

    ring.current = { client, messageId: message.id, status: "ringing" };
    setStatus("ringing");
    if (hasLeft.current) finish();
  };

  useEffect(() => {
    if (status !== "ringing") return;
    const timeout = setTimeout(() => report("missed"), RING_MS);
    return () => clearTimeout(timeout);
  }, [status, report]);

  useEffect(() => {
    if (status === "answered") ring.current.aloneSince = hasCompany ? null : Date.now();
    if (!hasCompany || !["ringing", "missed"].includes(status)) return;
    ring.current.answeredAt = Date.now();
    report("answered");
  }, [hasCompany, status, report]);

  useEffect(() => {
    if (!client) return;
    const { unsubscribe } = client.on("message.updated", ({ message }) => {
      if (message.id !== ring.current?.messageId || message.call?.status !== "declined") return;
      ring.current.status = "declined";
      setStatus("declined");
    });
    return unsubscribe;
  }, [client]);

  useEffect(() => {
    hasLeft.current = false;
    return () => {
      hasLeft.current = true;
      finish();
    };
  }, [finish]);

  return { status, startRinging };
};
export default useOutgoingCall;
