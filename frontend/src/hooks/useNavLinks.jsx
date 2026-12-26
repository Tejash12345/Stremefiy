import { BellIcon, HomeIcon, MessageCircleIcon, UserRoundIcon } from "lucide-react";
import { useLocation } from "react-router";
import useFriendRequests from "./useFriendRequests";
import { selectUnreadTotal, useChatStore } from "../store/useChatStore";

// The sidebar and the bottom bar show the same places
const useNavLinks = () => {
  const { pathname } = useLocation();
  const { incomingRequests } = useFriendRequests();
  const unread = useChatStore(selectUnreadTotal);

  const links = [
    { to: "/", label: "Home", icon: <HomeIcon className="size-5" aria-hidden="true" /> },
    {
      to: "/friends",
      label: "Friends",
      icon: <MessageCircleIcon className="size-5" aria-hidden="true" />,
      count: unread,
      countLabel: "unread messages",
    },
    {
      to: "/notifications",
      label: "Notifications",
      icon: <BellIcon className="size-5" aria-hidden="true" />,
      count: incomingRequests.length,
      countLabel: "friend requests",
    },
    { to: "/profile", label: "Profile", icon: <UserRoundIcon className="size-5" aria-hidden="true" /> },
  ];

  const openPage = pathname.startsWith("/chat") ? "/friends" : pathname;
  return links.map((link) => ({ ...link, isActive: link.to === openPage }));
};
export default useNavLinks;
