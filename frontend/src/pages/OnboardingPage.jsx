import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Logo from "../components/Logo";
import ProfileForm from "../components/ProfileForm";
import useAuthUser from "../hooks/useAuthUser";
import useLogout from "../hooks/useLogout";
import { completeOnboarding } from "../lib/api";
import { getErrorMessage } from "../lib/utils";

const OnboardingPage = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  const { logoutMutation } = useLogout();

  const { mutate: onboardingMutation, isPending } = useMutation({
    mutationFn: completeOnboarding,
    onSuccess: () => {
      toast.success("Your profile is ready");
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  return (
    <div className="flex min-h-dvh justify-center p-4 sm:p-8">
      <main className="my-auto w-full max-w-2xl rounded-xl border border-base-content/15 bg-base-200 p-5 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <button type="button" className="btn btn-ghost" onClick={() => logoutMutation()}>
            Log out
          </button>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Complete your profile</h1>
        <p className="mb-6 mt-1 text-base-content/80">
          Your two languages decide which partners you see first. You can change everything later.
        </p>

        <ProfileForm
          user={authUser}
          onSubmit={onboardingMutation}
          isPending={isPending}
          submitLabel="Find my language partners"
          pendingLabel="Saving..."
        />
      </main>
    </div>
  );
};
export default OnboardingPage;
