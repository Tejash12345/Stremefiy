import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router";

import HomePage from "./pages/HomePage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotificationsPage from "./pages/NotificationsPage.jsx";
import OnboardingPage from "./pages/OnboardingPage.jsx";
import FriendsPage from "./pages/FriendsPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

import { Toaster } from "react-hot-toast";

import ChatLoader from "./components/ChatLoader.jsx";
import InboxLayout from "./components/InboxLayout.jsx";
import IncomingCall from "./components/IncomingCall.jsx";
import Layout from "./components/Layout.jsx";
import PageLoader from "./components/PageLoader.jsx";
import useAuthUser from "./hooks/useAuthUser.js";
import useChatConnection from "./hooks/useChatConnection.js";
import { selectUnreadTotal, useChatStore } from "./store/useChatStore.js";

// The Stream SDKs are most of the bundle, so they load only when a chat or call opens
const CallPage = lazy(() => import("./pages/CallPage.jsx"));
const ChatPage = lazy(() => import("./pages/ChatPage.jsx"));

// Everything for signed-in people with a finished profile. A link opened while signed out,
// for example to a call, is remembered until after the login. After a logout it is not:
// the next person to sign in starts at home.
const MembersOnly = () => {
  const { authUser } = useAuthUser();
  const location = useLocation();
  const [wasSignedIn] = useState(Boolean(authUser));

  if (!authUser) {
    return <Navigate to="/login" state={wasSignedIn ? null : { from: location.pathname }} replace />;
  }
  if (!authUser.isOnboarded) return <Navigate to="/onboarding" state={location.state} replace />;
  return <Outlet key={authUser._id} />; // another account starts with fresh pages, not with this one's forms
};

const GuestsOnly = () => {
  const { authUser } = useAuthUser();
  const { state } = useLocation();

  return authUser ? <Navigate to={state?.from || "/"} replace /> : <Outlet />;
};

const App = () => {
  const { isLoading, authUser } = useAuthUser();
  useChatConnection();

  const incomingCall = useChatStore((state) => state.incomingCall);
  const unread = useChatStore(selectUnreadTotal);

  useEffect(() => {
    document.title = incomingCall
      ? `${incomingCall.caller.name} is calling | Streamify`
      : `${unread ? `(${unread}) ` : ""}Streamify`;
  }, [incomingCall, unread]);

  if (isLoading) return <PageLoader />;

  return (
    <>
      <Routes>
        <Route element={<GuestsOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
        </Route>

        <Route
          path="/onboarding"
          element={
            !authUser ? <Navigate to="/login" /> : authUser.isOnboarded ? <Navigate to="/" /> : <OnboardingPage key={authUser._id} />
          }
        />

        <Route element={<MembersOnly />}>
          <Route
            path="/call/:id"
            element={
              <Suspense fallback={<PageLoader />}>
                <CallPage />
              </Suspense>
            }
          />
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route element={<InboxLayout />}>
              <Route path="/friends" element={<FriendsPage />} />
              <Route
                path="/chat/:id"
                element={
                  <Suspense fallback={<ChatLoader />}>
                    <ChatPage />
                  </Suspense>
                }
              />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      {incomingCall && <IncomingCall key={incomingCall.messageId} />}
      <Toaster
        containerStyle={{ top: "max(1rem, env(safe-area-inset-top))" }}
        toastOptions={{ className: "!bg-base-300 !text-base-content !max-w-sm" }}
      />
    </>
  );
};

export default App;
