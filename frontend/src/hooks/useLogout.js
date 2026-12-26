import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { logout } from "../lib/api";
import { getErrorMessage } from "../lib/utils";

const useLogout = () => {
  const queryClient = useQueryClient();

  const {
    mutate: logoutMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: () => logout(),
    onSuccess: () => {
      queryClient.setQueryData(["authUser"], null);
      // friends, requests and the Stream token belong to this user: the next login must not see them
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "authUser" });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return { logoutMutation, isPending, error };
};
export default useLogout;
