import { MessageCircleIcon } from "lucide-react";
import EmptyState from "../components/EmptyState";
import useFriends from "../hooks/useFriends";

// Fills the space next to the list until a chat is chosen
const FriendsPage = () => {
  const { friends } = useFriends();
  if (friends.length === 0) return null;

  return (
    <div className="my-auto">
      <EmptyState icon={MessageCircleIcon} title="Choose a friend to chat with">
        You can also start a video call from every chat.
      </EmptyState>
    </div>
  );
};
export default FriendsPage;
