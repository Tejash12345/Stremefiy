import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { LogOutIcon } from "lucide-react";
import ProfileForm from "../components/ProfileForm";
import useAuthUser from "../hooks/useAuthUser";
import useLogout from "../hooks/useLogout";
import { updateMyProfile } from "../lib/api";
import { getErrorMessage } from "../lib/utils";

const ProfilePage = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  const { logoutMutation, isPending: isLoggingOut } = useLogout();

  const { mutate: saveProfile, isPending } = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (data) => {
      toast.success("Profile saved");
      queryClient.setQueryData(["authUser"], data);
      queryClient.invalidateQueries({ queryKey: ["partners"] }); // new languages, new matches
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Your profile</h1>
          <p className="mt-1 truncate text-base-content/80">{authUser.email}</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost lg:hidden"
          onClick={() => logoutMutation()}
          disabled={isLoggingOut}
        >
          <LogOutIcon className="size-5" aria-hidden="true" />
          Log out
        </button>
      </div>

      <ProfileForm
        user={authUser}
        onSubmit={saveProfile}
        isPending={isPending}
        submitLabel="Save changes"
        pendingLabel="Saving..."
      />
    </div>
  );
};
export default ProfilePage;
