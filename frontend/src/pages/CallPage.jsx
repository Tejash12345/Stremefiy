import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import useAuthUser from "../hooks/useAuthUser";
import useStreamToken from "../hooks/useStreamToken";

import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  CallControls,
  SpeakerLayout,
  StreamTheme,
  CallingState,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";

import "@stream-io/video-react-sdk/dist/css/styles.css";
import toast from "react-hot-toast";
import PageLoader from "../components/PageLoader";

const CallPage = () => {
  const { id: callId } = useParams();
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);

  const { authUser, isLoading } = useAuthUser();
  const { token, apiKey, errorMessage } = useStreamToken(authUser);

  useEffect(() => {
    if (!token || !apiKey || !authUser || !callId) return;

    let isStale = false;
    const videoClient = new StreamVideoClient({
      apiKey,
      user: {
        id: authUser._id,
        name: authUser.fullName,
        image: authUser.profilePic,
      },
      token,
    });
    const callInstance = videoClient.call("default", callId);

    setIsConnecting(true);

    const joining = callInstance
      .join({ create: true })
      .then(() => {
        if (isStale) return;
        setClient(videoClient);
        setCall(callInstance);
      })
      .catch((error) => {
        if (isStale) return;
        console.error("Error joining call:", error);
        toast.error("Could not join the call. Please try again.");
      })
      .finally(() => {
        if (!isStale) setIsConnecting(false);
      });

    // Leaving the page must end the call, otherwise the camera and microphone stay on
    return () => {
      isStale = true;
      setClient(null);
      setCall(null);
      joining
        .then(async () => {
          if (callInstance.state.callingState !== CallingState.LEFT) await callInstance.leave();
          await videoClient.disconnectUser();
        })
        .catch((error) => console.error("Error leaving call:", error));
    };
  }, [token, apiKey, authUser, callId]);

  if (!errorMessage && (isLoading || isConnecting)) return <PageLoader />;

  return (
    <div className="h-screen flex flex-col items-center justify-center">
      <div className="relative">
        {client && call ? (
          <StreamVideo client={client}>
            <StreamCall call={call}>
              <CallContent />
            </StreamCall>
          </StreamVideo>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-4 p-4 text-center">
            <p>{errorMessage || "Could not initialize call. Please refresh or try again later."}</p>
            <Link to="/" className="btn btn-outline btn-sm">
              Back to Home
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

const CallContent = () => {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();

  if (callingState === CallingState.LEFT) return <Navigate to="/" />;

  return (
    <StreamTheme>
      <SpeakerLayout />
      <CallControls />
    </StreamTheme>
  );
};

export default CallPage;
