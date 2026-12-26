// A call rings through a chat message with a `call` field: { id, status, seconds? }.
// Its sender keeps the status up to date, so the chat history shows how each call ended.
export const RING_MS = 45 * 1000;
const JOINABLE_MS = 2 * 60 * 60 * 1000;

export const getChannelId = (myId, friendId) => [myId, friendId].sort().join("-");

// Works for a channel id ("a-b") and for a call id ("a-b" or "a-b-random")
export const getFriendId = (id, myId) => {
  const people = id.split("-").slice(0, 2);
  return people.length === 2 && people.includes(myId) ? people.find((person) => person !== myId) : undefined;
};

// The random part keeps a call private: user ids alone are visible to other users.
export const createCallId = (myId, friendId) => {
  const random = [...crypto.getRandomValues(new Uint8Array(7))].map((byte) => byte.toString(16).padStart(2, "0"));
  return `${getChannelId(myId, friendId)}-${random.join("")}`;
};

// A caller who closes the browser never reports the end, so an old "ringing" counts as missed.
export const getCallStatus = (message) => {
  const age = Date.now() - new Date(message.created_at);
  return message.call.status === "ringing" && age > RING_MS ? "missed" : message.call.status;
};

export const isJoinable = (message) => {
  const age = Date.now() - new Date(message.created_at);
  return getCallStatus(message) === "ringing" || (message.call.status === "answered" && age < JOINABLE_MS);
};

export const getCallLabel = (message, isMine) => {
  switch (getCallStatus(message)) {
    case "ringing":
      return isMine ? "Calling" : "Incoming video call";
    case "missed":
      return isMine ? "No answer" : "Missed video call";
    case "declined":
      return "Declined video call";
    default:
      return "Video call";
  }
};
