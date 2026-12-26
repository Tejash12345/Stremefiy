import { useEffect, useState } from "react";
import { openFriendChannel } from "../lib/chat";

const useFriendChannel = (client, friendId) => {
  const [channel, setChannel] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (!client || !friendId) return;

    let isStale = false;

    openFriendChannel(client, friendId)
      .then((friendChannel) => !isStale && setChannel(friendChannel))
      .catch((error) => {
        if (isStale) return;
        console.error("Error opening the chat:", error);
        setHasFailed(true);
      });

    return () => {
      isStale = true;
      setChannel(null);
      setHasFailed(false);
    };
  }, [client, friendId]);

  return { channel, hasFailed };
};
export default useFriendChannel;
