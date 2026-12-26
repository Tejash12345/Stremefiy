import { Link } from "react-router";
import Avatar from "./Avatar";
import CountBadge from "./CountBadge";
import useFriends from "../hooks/useFriends";
import { useChatStore } from "../store/useChatStore";

const time = (conversation) => new Date(conversation?.lastMessage?.created_at || 0).getTime();

// Friends in one short row, the latest chats first
const FriendStrip = () => {
  const { friends, isLoading } = useFriends();
  const conversations = useChatStore((state) => state.conversations);
  const presence = useChatStore((state) => state.presence);

  if (isLoading) {
    return (
      <div className="flex gap-3 overflow-hidden" aria-hidden="true">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="flex h-[104px] w-20 shrink-0 flex-col items-center gap-2 pt-2">
            <div className="skeleton size-14 rounded-full" />
            <div className="skeleton h-3 w-14" />
          </div>
        ))}
      </div>
    );
  }

  if (friends.length === 0) {
    return (
      <p className="rounded-xl border border-base-content/10 bg-base-200 p-4 text-base-content/80">
        No friends yet. Send a request to someone below, and you can chat as soon as they accept.
      </p>
    );
  }

  const latestFirst = [...friends].sort((a, b) => time(conversations[b._id]) - time(conversations[a._id]));

  return (
    <ul className="-mx-4 flex gap-1 overflow-x-auto px-3 sm:-mx-6 sm:px-5 lg:-mx-2 lg:px-0">
      {latestFirst.slice(0, 20).map((friend) => (
        <li key={friend._id}>
          <Link
            to={`/chat/${friend._id}`}
            className="flex h-[104px] w-20 flex-col items-center gap-1.5 rounded-xl px-1 pt-2 -outline-offset-2 hover:bg-base-200"
          >
            <span className="relative">
              <Avatar
                src={friend.profilePic}
                name={friend.fullName}
                size="lg"
                online={presence[friend._id]?.online}
              />
              <CountBadge
                count={conversations[friend._id]?.unread}
                label="unread messages"
                className="absolute -right-1 -top-1 ring-2 ring-base-100"
              />
            </span>
            <span className="w-full truncate text-center text-sm">{friend.fullName.split(" ")[0]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
};
export default FriendStrip;
