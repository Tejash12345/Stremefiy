import { useEffect, useState } from "react";
import { Link } from "react-router";
import { PhoneMissedIcon, VideoIcon } from "lucide-react";
import { createCallId, getCallLabel, getCallStatus, getFriendId, isJoinable, RING_MS } from "../lib/calls";
import { formatDuration, formatListTime } from "../lib/utils";

// How a video call appears in the chat history
const CallNote = ({ message, isMine, myId }) => {
  const status = getCallStatus(message);
  const [, setTick] = useState(0);
  const [newCallId] = useState(() => createCallId(myId, getFriendId(message.call.id, myId)));

  // "ringing" runs out by itself
  useEffect(() => {
    if (status !== "ringing") return;
    const timeout = setTimeout(() => setTick((tick) => tick + 1), RING_MS + 1000);
    return () => clearTimeout(timeout);
  }, [status]);

  const isUnanswered = status === "missed" || status === "declined";
  const Icon = isUnanswered ? PhoneMissedIcon : VideoIcon;

  return (
    <div className={`my-2 flex ${isMine ? "justify-end" : ""}`}>
      <div className="flex max-w-full items-center gap-3 rounded-xl border border-base-content/15 bg-base-200 py-2 pl-4 pr-2">
        <Icon className={`size-5 shrink-0 ${isUnanswered ? "text-error" : "text-primary"}`} aria-hidden="true" />
        <div className="min-w-0 pr-2">
          <p className="font-medium">{getCallLabel(message, isMine)}</p>
          <p className="text-sm text-base-content/80">
            {formatListTime(message.created_at)}
            {message.call.seconds > 0 && `, ${formatDuration(message.call.seconds)}`}
          </p>
        </div>
        {isJoinable(message) ? (
          <Link to={`/call/${message.call.id}`} className="btn btn-primary h-11 min-h-11">
            Join
          </Link>
        ) : (
          isUnanswered && (
            <Link to={`/call/${newCallId}`} state={{ ring: true }} className="btn btn-outline h-11 min-h-11">
              {isMine ? "Call again" : "Call back"}
            </Link>
          )
        )}
      </div>
    </div>
  );
};
export default CallNote;
