import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { acceptFriendRequest, deleteFriendRequest, sendFriendRequest } from "../lib/api";
import { getErrorMessage } from "../lib/utils";

const ACTIONS = { send: sendFriendRequest, accept: acceptFriendRequest, remove: deleteFriendRequest };

// Sending, accepting, declining and cancelling all change the same four lists
const useRequestActions = () => {
  const queryClient = useQueryClient();

  const { mutate, isPending, variables } = useMutation({
    mutationFn: ({ action, id }) => ACTIONS[action](id),
    onError: (error) => toast.error(getErrorMessage(error)),
    // after an error too: the other person may have acted first
    onSettled: () =>
      Promise.all(
        ["partners", "friends", "friendRequests", "outgoingFriendReqs"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] })
        )
      ),
  });

  return {
    sendRequest: (userId) => mutate({ action: "send", id: userId }),
    acceptRequest: (requestId) => mutate({ action: "accept", id: requestId }),
    removeRequest: (requestId) => mutate({ action: "remove", id: requestId }),
    pendingId: isPending ? variables.id : null,
  };
};
export default useRequestActions;
