import { useQuery } from "@tanstack/react-query";
import { getAuthUser } from "../lib/api";

const loadAuthUser = async ({ client, queryKey }) => {
  try {
    const data = await getAuthUser();
    // Another account, perhaps signed in from another tab, must not see what was loaded for this one
    if (data?.user._id !== client.getQueryData(queryKey)?.user._id) {
      client.removeQueries({ predicate: (query) => query.queryKey[0] !== "authUser" });
    }
    return data;
  } catch (error) {
    // A failed request says nothing about the session, so whoever is signed in stays signed in
    if (client.getQueryData(queryKey)) throw error;
    return null;
  }
};

const useAuthUser = () => {
  const authUser = useQuery({
    queryKey: ["authUser"],
    queryFn: loadAuthUser,
    retry: false, // auth check
  });

  return { isLoading: authUser.isLoading, authUser: authUser.data?.user };
};
export default useAuthUser;
