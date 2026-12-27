import { useQuery } from "@tanstack/react-query";
import { getStreamToken } from "../lib/api";
import { getErrorMessage } from "../lib/utils";

const useStreamToken = (authUser) => {
  const { data, error, refetch } = useQuery({
    queryKey: ["streamToken", authUser?._id], // Stream rejects the token of another user
    queryFn: getStreamToken,
    enabled: !!authUser, // this will run only when authUser is available
    staleTime: Infinity,
    retry: 1,
  });

  return {
    token: data?.token,
    // the key the token was signed for; the build-time variable is only a fallback
    apiKey: data?.apiKey || import.meta.env.VITE_STREAM_API_KEY,
    isAiEnabled: Boolean(data?.isAiEnabled),
    refetch,
    errorMessage: error ? getErrorMessage(error) : null,
  };
};
export default useStreamToken;
