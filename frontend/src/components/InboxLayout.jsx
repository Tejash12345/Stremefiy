import { Outlet, useParams } from "react-router";
import ConversationList from "./ConversationList";

// Tablets and up show the friends next to the open chat; a phone shows one of the two
const InboxLayout = () => {
  const { id: openFriendId } = useParams();

  return (
    <div className="flex h-full">
      <div
        className={`w-full flex-col border-base-content/10 md:flex md:w-72 md:shrink-0 md:border-r xl:w-80 ${
          openFriendId ? "hidden" : "flex"
        }`}
      >
        <ConversationList />
      </div>
      <div className={`min-w-0 flex-1 flex-col md:flex ${openFriendId ? "flex" : "hidden"}`}>
        <Outlet />
      </div>
    </div>
  );
};
export default InboxLayout;
