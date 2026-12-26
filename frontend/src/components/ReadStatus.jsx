import { CheckCheckIcon, CheckIcon } from "lucide-react";
import { useChatContext, useMessageContext } from "stream-chat-react";

// Under the last message that was read, and the last one that was delivered
const ReadStatus = () => {
  const { client } = useChatContext();
  const { isMyMessage, lastReceivedId, message, readBy, threadList } = useMessageContext();
  if (!isMyMessage() || threadList || message.type === "error") return null;

  const isRead = readBy?.some((user) => user.id !== client.userID);
  if (!isRead && message.id !== lastReceivedId) return null;

  const Icon = isRead ? CheckCheckIcon : CheckIcon;
  return (
    <span className="mr-2 inline-flex items-center gap-1">
      <Icon className="size-3.5" aria-hidden="true" />
      {isRead ? "Read" : "Sent"}
    </span>
  );
};
export default ReadStatus;
