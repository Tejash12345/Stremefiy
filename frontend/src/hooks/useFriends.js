import { useQuery } from "@tanstack/react-query";
import { getUserFriends } from "../lib/api";

export const friendsQuery = {
  queryKey: ["friends"],
  queryFn: getUserFriends,
  staleTime: 15 * 1000, // several parts of a page share one request
};

const useFriends = ({ enabled = true } = {}) => {
  const { data, isLoading, isError, refetch } = useQuery({
    ...friendsQuery,
    enabled,
    refetchInterval: 60 * 1000, // shows a friend who accepted meanwhile; pauses while the tab is hidden
  });

  return { friends: data || [], isLoading, isError, refetch };
};
export default useFriends;
