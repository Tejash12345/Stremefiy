import { useMemo } from "react";
import { Link, useParams } from "react-router";
import {
  Channel,
  Chat,
  DateSeparator,
  MessageInput,
  MessageInputFlat,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import { LockIcon, MessageCircleIcon, WifiOffIcon } from "lucide-react";
import "stream-chat-react/dist/css/v2/index.css";
import "../chat.css";

import ChatHeader from "../components/ChatHeader";
import ChatLoader from "../components/ChatLoader";
import ChatMessage from "../components/ChatMessage";
import EmptyState from "../components/EmptyState";
import LanguageHelper from "../components/LanguageHelper";
import ReadStatus from "../components/ReadStatus";
import StreamAvatar from "../components/StreamAvatar";
import useAuthUser from "../hooks/useAuthUser";
import useFriendChannel from "../hooks/useFriendChannel";
import useFriends from "../hooks/useFriends";
import useStreamToken from "../hooks/useStreamToken";
import { useChatStore } from "../store/useChatStore";
import { useTranslationStore } from "../store/useTranslationStore";
import { capitialize } from "../lib/utils";

const ComposerWithHelper = () => (
  <>
    <LanguageHelper />
    <MessageInputFlat />
  </>
);

const CenteredDate = (props) => <DateSeparator {...props} position="center" />;

// On a phone the keyboard would cover the chat as soon as it opens
const hasKeyboard = window.matchMedia("(pointer: fine)").matches;
const keepTitle = () => {}; // App.jsx counts the unread messages in the title

const ChatPage = () => {
  const { id: friendId } = useParams();
  const { authUser } = useAuthUser();
  const { friends, isLoading } = useFriends();
  const friend = friends.find(({ _id }) => _id === friendId);

  const { errorMessage, isAiEnabled, refetch } = useStreamToken(authUser);
  const client = useChatStore((state) => state.client);
  const isDisconnected = useChatStore((state) => state.hasFailed);
  const retry = useChatStore((state) => state.retry);
  const { channel, hasFailed } = useFriendChannel(client, friend?._id);

  const translate = useTranslationStore((state) => state.translate);
  const messageActions = useMemo(
    () => (isAiEnabled ? { "Translate with AI": translate } : undefined),
    [isAiEnabled, translate]
  );

  const EmptyChat = useMemo(
    () =>
      ({ listType }) =>
        listType === "message" && (
          <EmptyState icon={MessageCircleIcon} title={`Say hello to ${friend?.fullName}`}>
            They speak {capitialize(friend?.nativeLanguage)} and are learning {capitialize(friend?.learningLanguage)}.
          </EmptyState>
        ),
    [friend?.fullName, friend?.nativeLanguage, friend?.learningLanguage]
  );

  if (!isLoading && !friend) {
    return (
      <div className="my-auto">
        <EmptyState
          icon={LockIcon}
          title="This chat is not available"
          action={
            <Link to="/friends" className="btn btn-primary">
              Back to friends
            </Link>
          }
        >
          You can chat with someone once they are in your friends list.
        </EmptyState>
      </div>
    );
  }

  if (!friend) return <ChatLoader />;

  const isBroken = errorMessage || isDisconnected || hasFailed;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ChatHeader key={friendId} friend={friend} myId={authUser._id} />

      {isBroken ? (
        <div className="my-auto">
          <EmptyState
            icon={WifiOffIcon}
            title="Could not connect to chat"
            action={
              <button type="button" className="btn btn-primary" onClick={() => (errorMessage ? refetch() : retry())}>
                Try again
              </button>
            }
          >
            {errorMessage || "Please check your connection. Your messages are safe."}
          </EmptyState>
        </div>
      ) : !channel ? (
        <ChatLoader />
      ) : (
        <div className="chat-area min-h-0 flex-1 pb-[env(safe-area-inset-bottom)]">
          <Chat client={client} theme="messaging">
            <Channel
              channel={channel}
              Avatar={StreamAvatar}
              DateSeparator={CenteredDate}
              EmptyStateIndicator={EmptyChat}
              Message={ChatMessage}
              MessageStatus={ReadStatus}
              activeUnreadHandler={keepTitle}
            >
              <Window>
                <MessageList customMessageActions={messageActions} />
                <MessageInput
                  audioRecordingEnabled
                  focus={hasKeyboard}
                  grow
                  maxRows={6}
                  Input={isAiEnabled ? ComposerWithHelper : MessageInputFlat}
                />
              </Window>
              <Thread />
            </Channel>
          </Chat>
        </div>
      )}
    </div>
  );
};
export default ChatPage;
