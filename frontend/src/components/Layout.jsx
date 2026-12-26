import { Outlet, useLocation } from "react-router";
import MobileNav from "./MobileNav";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const Layout = () => {
  const { pathname } = useLocation();
  // an open chat needs the whole height of a phone; its header has a way back
  const isChatPage = pathname.startsWith("/chat");

  return (
    <div className="flex h-dvh">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {!isChatPage && <Navbar />}
        {/* the key makes every page start at its top */}
        <main key={isChatPage ? "/friends" : pathname} className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
        {!isChatPage && <MobileNav />}
      </div>
    </div>
  );
};
export default Layout;
