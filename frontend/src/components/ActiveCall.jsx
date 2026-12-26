import { useEffect, useState } from "react";
import {
  CallingState,
  DefaultParticipantViewUI,
  SpeakerLayout,
  StreamTheme,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import Avatar from "./Avatar";
import CallControls from "./CallControls";

const WAITING_TEXT = {
  ringing: "Calling...",
  missed: "No answer. You can wait here or try again.",
  declined: "Cannot talk right now.",
};

const VideoOff = ({ participant }) => (
  <div className="flex size-full items-center justify-center">
    <Avatar src={participant.image} name={participant.name} size="xl" className="call-avatar" />
  </div>
);

const SmallVideoDetails = () => <DefaultParticipantViewUI showMenuButton={false} indicatorsVisible={false} />;

const ActiveCall = ({ friend, ringStatus, onCallAgain, onLeave }) => {
  const { useCallCallingState, useHasOngoingScreenShare, useParticipants } = useCallStateHooks();
  const isReconnecting = useCallCallingState() !== CallingState.JOINED;
  const isScreenShared = useHasOngoingScreenShare();
  const peopleCount = useParticipants().length;

  const isAlone = peopleCount < 2;

  const [hadCompany, setHadCompany] = useState(false);
  useEffect(() => {
    if (!isAlone) setHadCompany(true);
  }, [isAlone]);

  return (
    <StreamTheme className="active-call flex h-dvh flex-col bg-black text-white">
      <div className={`relative min-h-0 flex-1 ${peopleCount <= 2 && !isScreenShared ? "one-on-one" : ""}`}>
        <SpeakerLayout
          VideoPlaceholder={VideoOff}
          ParticipantViewUIBar={SmallVideoDetails}
          ParticipantViewUISpotlight={isAlone ? SmallVideoDetails : DefaultParticipantViewUI}
        />

        {isReconnecting && (
          <p role="status" className="absolute inset-x-0 top-4 mx-auto w-fit rounded-full bg-black/80 px-4 py-2 text-sm">
            Connection lost. Reconnecting...
          </p>
        )}

        {isAlone && !isReconnecting && (
          <div className="absolute inset-x-4 top-4 mx-auto flex max-w-sm items-center gap-3 rounded-2xl bg-black/80 p-3 pr-4">
            {friend && <Avatar src={friend.profilePic} name={friend.fullName} />}
            <div role="status" className="min-w-0 flex-1">
              <p className="truncate font-semibold">{friend?.fullName || "Nobody else is here yet"}</p>
              <p className="text-sm text-white/80">
                {WAITING_TEXT[ringStatus] || (hadCompany ? "Left the call" : "Waiting for others to join")}
              </p>
            </div>
            {(ringStatus === "missed" || ringStatus === "declined") && (
              <button type="button" className="btn btn-primary h-11 min-h-11" onClick={onCallAgain}>
                Call again
              </button>
            )}
          </div>
        )}
      </div>

      <CallControls onLeave={onLeave} />
    </StreamTheme>
  );
};
export default ActiveCall;
