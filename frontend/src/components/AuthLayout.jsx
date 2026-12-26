import Logo from "./Logo";
import { getErrorMessage } from "../lib/utils";

const AuthLayout = ({ error, children }) => (
  <div className="flex min-h-dvh flex-col items-center p-4 sm:p-8">
    <main className="my-auto flex w-full max-w-md overflow-hidden rounded-xl border border-base-content/15 bg-base-200 lg:max-w-5xl">
      <div className="w-full p-5 sm:p-8 lg:w-1/2 lg:p-10">
        <Logo className="mb-6" />

        {error && (
          <div role="alert" className="mb-5 rounded-lg border border-error bg-error/10 px-4 py-3 text-sm">
            {getErrorMessage(error)}
          </div>
        )}

        {children}
      </div>

      <div className="hidden w-1/2 flex-col items-center justify-center bg-base-300 p-10 text-center lg:flex">
        {/* lazy: phones never show it, so they do not download it */}
        <img src="/i.png" alt="" width="384" height="384" loading="lazy" className="w-full max-w-sm" />
        <h2 className="mt-6 text-xl font-semibold">Connect with language partners worldwide</h2>
        <p className="mt-2 text-base-content/80">
          Practice conversations, make friends, and improve your language skills together
        </p>
      </div>
    </main>
  </div>
);
export default AuthLayout;
