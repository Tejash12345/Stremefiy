import { useState } from "react";
import { Link, NavLink } from "react-router";
import { SearchIcon, SearchXIcon, UsersIcon, WifiOffIcon } from "lucide-react";
import Avatar from "./Avatar";
import CountBadge from "./CountBadge";
import EmptyState from "./EmptyState";
import useAuthUser from "../hooks/useAuthUser";
import useFriends from "../hooks/useFriends";
import { useChatStore } from "../store/useChatStore";
import { getCallLabel } from "../lib/calls";
import { capitialize, formatListTime } from "../lib/utils";

const ATTACHMENTS = { image: "Photo", video: "Video", voiceRecording: "Voice message", audio: "Audio" };

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "online", label: "Online" },
];

const getPreview = (message, myId) => {
  if (message.type === "deleted") return "Message deleted";

  const isMine = message.user?.id === myId;
  if (message.call) return getCallLabel(message, isMine);

  const text = message.text || ATTACHMENTS[message.attachments?.[0]?.type] || "File";
  return isMine ? `You: ${text}` : text;
};

const SORTERS = {
  recent: (a, b) => new Date(b.lastMessage?.created_at || 0) - new Date(a.lastMessage?.created_at || 0),
  name: () => 0,
  language: (a, b) => a.friend.nativeLanguage.localeCompare(b.friend.nativeLanguage),
};

const ConversationRow = ({ friend, lastMessage, unread, isOnline, myId }) => (
  <li>
    <NavLink
      to={`/chat/${friend._id}`}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg p-2.5 -outline-offset-2 ${
          isActive ? "bg-primary/15" : "hover:bg-base-content/5"
        }`
      }
    >
      <Avatar src={friend.profilePic} name={friend.fullName} online={isOnline} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <h3 className="min-w-0 flex-1 truncate font-semibold">{friend.fullName}</h3>
          {lastMessage && (
            <time
              dateTime={new Date(lastMessage.created_at).toISOString()}
              className="shrink-0 text-xs text-base-content/80"
            >
              {formatListTime(lastMessage.created_at)}
            </time>
          )}
        </div>
        <div className="mt-0.5 flex items-center gap-2">
          <p className={`min-w-0 flex-1 truncate text-sm ${unread ? "font-semibold" : "text-base-content/80"}`}>
            {lastMessage
              ? getPreview(lastMessage, myId)
              : `Speaks ${capitialize(friend.nativeLanguage)}, learning ${capitialize(friend.learningLanguage)}`}
          </p>
          <CountBadge count={unread} label="unread messages" />
        </div>
      </div>
    </NavLink>
  </li>
);

const ConversationList = () => {
  const { authUser } = useAuthUser();
  const { friends, isLoading, isError, refetch } = useFriends();
  const conversations = useChatStore((state) => state.conversations);
  const presence = useChatStore((state) => state.presence);

  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recent");

  const search = searchTerm.trim().toLowerCase();
  const rows = friends
    .map((friend) => ({
      friend,
      lastMessage: conversations[friend._id]?.lastMessage,
      unread: conversations[friend._id]?.unread || 0,
      isOnline: Boolean(presence[friend._id]?.online),
    }))
    .filter(
      ({ friend, unread, isOnline }) =>
        [friend.fullName, friend.nativeLanguage, friend.learningLanguage].some((text) =>
          text.toLowerCase().includes(search)
        ) &&
        (filter !== "unread" || unread > 0) &&
        (filter !== "online" || isOnline)
    )
    .sort((a, b) => SORTERS[sortBy](a, b) || a.friend.fullName.localeCompare(b.friend.fullName));

  return (
    <>
      <div className="space-y-3 px-4 pb-3 pt-6 sm:px-6 md:px-4 md:pt-5">
        <h1 className="text-2xl font-bold tracking-tight">Friends</h1>

        {friends.length > 0 && (
          <>
            <label className="input input-bordered flex items-center gap-2">
              <SearchIcon className="size-5 shrink-0 text-base-content/80" aria-hidden="true" />
              <input
                type="search"
                className="min-w-0 grow"
                placeholder="Name or language"
                aria-label="Search friends"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </label>

            <div className="flex items-center gap-1">
              {FILTERS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                  className={`h-11 min-w-11 rounded-lg px-2 text-sm font-medium ${
                    filter === value ? "bg-base-content/15" : "hover:bg-base-content/5"
                  }`}
                >
                  {label}
                </button>
              ))}
              <select
                aria-label="Sort friends"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="select h-11 min-h-11 w-auto min-w-0 flex-1 bg-transparent pl-1 pr-8 text-right text-sm"
              >
                <option value="recent">Recent</option>
                <option value="name">Name</option>
                <option value="language">Language</option>
              </select>
            </div>
          </>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4 sm:px-4 md:px-2">
        {isLoading ? (
          <div className="space-y-2 px-2.5" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="flex h-[68px] items-center gap-3">
                <div className="skeleton size-12 shrink-0 rounded-full bg-base-200" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-2/5 bg-base-200" />
                  <div className="skeleton h-3 w-4/5 bg-base-200" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            icon={WifiOffIcon}
            title="Your friends could not be loaded"
            action={
              <button type="button" className="btn btn-primary" onClick={() => refetch()}>
                Try again
              </button>
            }
          />
        ) : friends.length === 0 ? (
          <EmptyState
            icon={UsersIcon}
            title="No friends yet"
            action={
              <Link to="/" className="btn btn-primary">
                Find language partners
              </Link>
            }
          >
            Send someone a friend request. Your chat opens when they accept.
          </EmptyState>
        ) : rows.length === 0 ? (
          <EmptyState icon={SearchXIcon} title="No friends match">
            {filter === "unread" ? "You have read everything." : "Try another name or filter."}
          </EmptyState>
        ) : (
          <ul className="space-y-0.5">
            {rows.map((row) => (
              <ConversationRow key={row.friend._id} {...row} myId={authUser._id} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
};
export default ConversationList;
