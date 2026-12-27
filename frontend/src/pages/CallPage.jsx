import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { CallingState, StreamCall, StreamVideo, useCallStateHooks } from "@stream-io/video-react-sdk";
import { ArrowLeftIcon, WifiOffIcon } from "lucide-react";
import toast from "react-hot-toast";
import "@stream-io/video-react-sdk/dist/css/styles.css";
import "../call.css";

import ActiveCall from "../components/ActiveCall";
import CallLobby from "../components/CallLobby";
import EmptyState from "../components/EmptyState";
import PageLoader from "../components/PageLoader";
import useAuthUser from "../hooks/useAuthUser";
import useFriends from "../hooks/useFriends";
import useOutgoingCall from "../hooks/useOutgoingCall";
import useStreamToken from "../hooks/useStreamToken";
import useVideoCall from "../hooks/useVideoCall";
import { getFriendId } from "../lib/calls";

const CallPage = () => {
  const { id: callId } = useParams();
  const { authUser } = useAuthUser();
  const [user] = useState(authUser); // a profile change elsewhere must not interrupt the call
  const { token, apiKey, errorMessage, refetch } = useStreamToken(user);
  const { friends } = useFriends();
  const { session, join } = useVideoCall({ user, token, apiKey, callId });

  const friend = friends.find(({ _id }) => _id === getFriendId(callId, user._id));
  const backTo = friend ? `/chat/${friend._id}` : "/";

  if (errorMessage) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <EmptyState
          icon={WifiOffIcon}
          title="The call could not be prepared"
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" className="btn btn-primary" onClick={() => refetch()}>
                Try again
              </button>
              <Link to={backTo} className="btn btn-ghost">
                Go back
              </Link>
            </div>
          }
        >
          {errorMessage}
        </EmptyState>
      </div>
    );
  }

  // After accepting another call from this page, the session is still the old call for one render
  if (session?.call.id !== callId) return <PageLoader />;

  return (
    <StreamVideo client={session.client}>
      <StreamCall call={session.call}>
        <CallContent key={callId} call={session.call} join={join} user={user} friend={friend} backTo={backTo} />
      </StreamCall>
    </StreamVideo>
  );
};

const CallContent = ({ call, join, user, friend, backTo }) => {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const { useCallCallingState, useRemoteParticipants } = useCallStateHooks();
  const callingState = useCallCallingState();
  const hasCompany = useRemoteParticipants().length > 0;
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState(null);

  const { status: ringStatus, startRinging } = useOutgoingCall({ callId: call.id, friendId: friend?._id, hasCompany });
  const shouldRing = Boolean(state?.ring && friend);

  const hasLeft = useRef(false);
  useEffect(() => {
    hasLeft.current = false;
    return () => {
      hasLeft.current = true;
    };
  }, []);

  const ringFriend = async () => {
    try {
      await startRinging();
    } catch (error) {
      console.error("Error ringing:", error);
      toast.error(`${friend.fullName} could not be called. Please check your connection.`);
    }
  };

  const handleJoin = async () => {
    setIsJoining(true);
    setError(null);
    try {
      await join();
      if (hasLeft.current) return; // went back or accepted another call while this one was connecting
      navigate(pathname, { replace: true, state: null }); // a reload must not ring again
      if (shouldRing && call.state.remoteParticipants.length === 0) await ringFriend();
    } catch (error) {
      console.error("Error joining call:", error);
      setError("Could not join the call. Please check your connection and try again.");
    } finally {
      setIsJoining(false);
    }
  };

  const handleLeave = useCallback(() => navigate(backTo, { replace: true }), [navigate, backTo]);

  // ended from outside, for example by the owner of the call
  useEffect(() => {
    if (callingState === CallingState.LEFT) handleLeave();
  }, [callingState, handleLeave]);

  const isInCall = [
    CallingState.JOINED,
    CallingState.RECONNECTING,
    CallingState.MIGRATING,
    CallingState.OFFLINE,
  ].includes(callingState);

  // Someone who pressed "Accept" has already decided to join, also when this call was already open
  const answered = useRef(null);
  useEffect(() => {
    if (!state?.answer || answered.current === state) return;
    answered.current = state;
    if (!isJoining && !isInCall) handleJoin();
  });

  if (isInCall) {
    return <ActiveCall friend={friend} ringStatus={ringStatus} onCallAgain={ringFriend} onLeave={handleLeave} />;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="p-1 sm:p-3">
        <Link to={backTo} className="btn btn-ghost px-3">
          <ArrowLeftIcon className="size-5" aria-hidden="true" />
          Back
        </Link>
      </header>
      <main className="flex flex-1 items-start px-4 pb-6 sm:px-6 lg:items-center lg:pb-20">
        <CallLobby
          call={call}
          user={user}
          title={friend ? `Video call with ${friend.fullName}` : "Video call"}
          joinLabel={shouldRing ? `Call ${friend.fullName.split(" ")[0]}` : "Join call"}
          isJoining={isJoining}
          error={
            error ||
            (callingState === CallingState.RECONNECTING_FAILED && "The connection was lost. You can join again.")
          }
          onJoin={handleJoin}
        />
      </main>
    </div>
  );
};

export default CallPage;
