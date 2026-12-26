import { MessageSimple, useChatContext, useMessageContext } from "stream-chat-react";
import CallNote from "./CallNote";
import MessageTranslation from "./MessageTranslation";

const ChatMessage = (props) => {
  const { client } = useChatContext();
  const { message, isMyMessage } = useMessageContext();

  if (message.call && message.type !== "deleted") {
    return <CallNote message={message} isMine={isMyMessage()} myId={client.userID} />;
  }

  return (
    <>
      <MessageSimple {...props} />
      <MessageTranslation message={message} />
    </>
  );
};
export default ChatMessage;
