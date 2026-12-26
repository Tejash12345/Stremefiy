import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, VideoIcon } from "lucide-react";
import Avatar from "./Avatar";
import { useChatStore } from "../store/useChatStore";
import { createCallId } from "../lib/calls";
import { formatTimeAgo } from "../lib/utils";

const ChatHeader = ({ friend, myId }) => {
  const { online, lastActive } = useChatStore((state) => state.presence[friend._id]) || {};
  const [callId] = useState(() => createCallId(myId, friend._id));

  return (
    <header className="flex min-h-16 shrink-0 items-center gap-2 border-b border-base-content/10 bg-base-200 px-1 pt-[env(safe-area-inset-top)] sm:px-3">
      <Link to="/friends" className="btn btn-circle btn-ghost md:hidden" aria-label="Back to friends">
        <ArrowLeftIcon className="size-5" />
      </Link>
      <Avatar src={friend.profilePic} name={friend.fullName} size="sm" online={online} className="md:ml-1" />
      <div className="min-w-0 flex-1 pl-1">
        <h2 className="truncate font-semibold leading-tight">{friend.fullName}</h2>
        <p className="truncate text-sm text-base-content/80">
          {online ? "Online" : lastActive ? `Active ${formatTimeAgo(lastActive)}` : "Offline"}
        </p>
      </div>
      <Link
        to={`/call/${callId}`}
        state={{ ring: true }}
        className="btn btn-primary mr-1 px-3 sm:px-4"
        aria-label={`Video call with ${friend.fullName}`}
      >
        <VideoIcon className="size-5" aria-hidden="true" />
        <span className="hidden sm:inline">Video call</span>
      </Link>
    </header>
  );
};
export default ChatHeader;
