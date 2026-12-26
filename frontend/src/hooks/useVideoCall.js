import { useEffect, useRef, useState } from "react";
import { CallingState, StreamVideoClient } from "@stream-io/video-react-sdk";

// Prepares the call without joining it, so that the lobby can use its camera and microphone
const useVideoCall = ({ user, token, apiKey, callId }) => {
  const [session, setSession] = useState(null);
  const joining = useRef(null);

  useEffect(() => {
    if (!token || !apiKey) return;

    const client = new StreamVideoClient({
      apiKey,
      user: { id: user._id, name: user.fullName, image: user.profilePic },
      token,
    });
    const call = client.call("default", callId);
    setSession({ client, call });

    // Leaving the page must end the call, otherwise the camera and microphone stay on
    return () => {
      setSession(null);
      Promise.resolve(joining.current)
        .catch(() => {}) // already shown to the user
        .then(async () => {
          if (call.state.callingState !== CallingState.LEFT) await call.leave();
          await client.disconnectUser();
        })
        .catch((error) => console.error("Error leaving call:", error));
      joining.current = null;
    };
  }, [user, token, apiKey, callId]);

  const join = () => {
    joining.current = session.call.join({ create: true });
    return joining.current;
  };

  return { session, join };
};
export default useVideoCall;
