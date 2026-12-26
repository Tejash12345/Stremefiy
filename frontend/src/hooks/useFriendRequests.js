import { useQuery } from "@tanstack/react-query";
import { getFriendRequests } from "../lib/api";

const useFriendRequests = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["friendRequests"],
    queryFn: getFriendRequests,
    staleTime: 15 * 1000, // the navbar, sidebar and notifications page share one request
    refetchInterval: 60 * 1000, // keeps the badge current; pauses while the tab is hidden
  });

  return {
    incomingRequests: data?.incomingReqs || [],
    acceptedRequests: data?.acceptedReqs || [],
    isLoading,
  };
};
export default useFriendRequests;
