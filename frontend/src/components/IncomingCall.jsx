import { useEffect } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { PhoneOffIcon, VideoIcon } from "lucide-react";
import Avatar from "./Avatar";
import { useChatStore } from "../store/useChatStore";
import { declineCall } from "../lib/api";
import { playRingtone } from "../lib/ringtone";
import { getErrorMessage } from "../lib/utils";

const IncomingCall = () => {
  const { messageId, callId, caller } = useChatStore((state) => state.incomingCall);
  const navigate = useNavigate();

  useEffect(() => {
    const stopRingtone = playRingtone();
    navigator.vibrate?.([300, 200, 300]);
    return stopRingtone;
  }, [messageId]);

  const close = () => useChatStore.setState({ incomingCall: null });

  const handleAccept = () => {
    close();
    navigate(`/call/${callId}`, { state: { answer: true } });
  };

  const handleDecline = () => {
    close();
    declineCall(messageId).catch((error) => toast.error(getErrorMessage(error)));
  };

  return (
    <div
      role="alertdialog"
      aria-labelledby="incoming-call-title"
      className="fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-50 mx-auto max-w-sm rounded-2xl border border-base-content/20 bg-base-200 p-4 shadow-2xl sm:left-auto sm:right-4 sm:mx-0 sm:w-96"
    >
      <div className="flex items-center gap-3">
        <Avatar src={caller.image} name={caller.name} size="lg" />
        <p id="incoming-call-title" role="alert" className="min-w-0">
          <span className="line-clamp-2 break-words text-lg font-semibold leading-snug">{caller.name}</span>
          <span className="block text-sm text-base-content/80">Incoming video call</span>
        </p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" className="btn btn-outline" onClick={handleDecline}>
          <PhoneOffIcon className="size-5" aria-hidden="true" />
          Decline
        </button>
        <button type="button" className="btn btn-primary" onClick={handleAccept}>
          <VideoIcon className="size-5" aria-hidden="true" />
          Accept
        </button>
      </div>
    </div>
  );
};
export default IncomingCall;
