import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import useAuthUser from "../hooks/useAuthUser";
import useStreamToken from "../hooks/useStreamToken";

import {
  Channel,
  ChannelHeader,
  Chat,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import { StreamChat } from "stream-chat";
import toast from "react-hot-toast";

import ChatLoader from "../components/ChatLoader";
import CallButton from "../components/CallButton";

const ChatPage = () => {
  const { id: targetUserId } = useParams();

  const [chatClient, setChatClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);

  const { authUser } = useAuthUser();

  const { token, apiKey, errorMessage } = useStreamToken(authUser);

  useEffect(() => {
    if (!token || !apiKey || !authUser) return;

    let isStale = false;
    // One client per visit, not the shared singleton: that one stays connected as the first user
    // and rejects whoever logs in next.
    const client = new StreamChat(apiKey);

    const initChat = async () => {
      try {
        await client.connectUser(
          {
            id: authUser._id,
            name: authUser.fullName,
            image: authUser.profilePic,
          },
          token
        );

        //
        const channelId = [authUser._id, targetUserId].sort().join("-");

        // you and me
        // if i start the chat => channelId: [myId, yourId]
        // if you start the chat => channelId: [yourId, myId]  => [myId,yourId]

        const currChannel = client.channel("messaging", channelId, {
          members: [authUser._id, targetUserId],
        });

        await currChannel.watch();

        if (isStale) return;
        setChatClient(client);
        setChannel(currChannel);
      } catch (error) {
        if (isStale) return;
        console.error("Error initializing chat:", error);
        setHasFailed(true);
        toast.error("Could not connect to chat. Please try again.");
      }
    };

    setHasFailed(false);
    const connecting = initChat();

    return () => {
      isStale = true;
      setChatClient(null);
      setChannel(null);
      connecting
        .then(() => client.disconnectUser())
        .catch((error) => console.error("Error disconnecting chat:", error));
    };
  }, [token, apiKey, authUser, targetUserId]);

  const handleVideoCall = async () => {
    if (!channel) return;

    const callUrl = `${window.location.origin}/call/${channel.id}`;

    try {
      await channel.sendMessage({
        text: `I've started a video call. Join me here: ${callUrl}`,
      });
      toast.success("Video call link sent successfully!");
    } catch (error) {
      console.error("Error sending call link:", error);
      toast.error("Could not send the video call link.");
    }
  };

  if (errorMessage || hasFailed) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center gap-4 p-4 text-center">
        <p>{errorMessage || "Could not connect to chat. Please refresh or try again later."}</p>
        <Link to="/" className="btn btn-outline btn-sm">
          Back to Home
        </Link>
      </div>
    );
  }

  if (!chatClient || !channel) return <ChatLoader />;

  return (
    <div className="h-[93vh]">
      <Chat client={chatClient}>
        <Channel channel={channel}>
          <div className="w-full relative">
            <CallButton handleVideoCall={handleVideoCall} />
            <Window>
              <ChannelHeader />
              <MessageList />
              <MessageInput focus />
            </Window>
          </div>
          <Thread />
        </Channel>
      </Chat>
    </div>
  );
};
export default ChatPage;
