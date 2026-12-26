import { Link } from "react-router";
import { LogOutIcon } from "lucide-react";
import Avatar from "./Avatar";
import CountBadge from "./CountBadge";
import Logo from "./Logo";
import ThemeSelector from "./ThemeSelector";
import useAuthUser from "../hooks/useAuthUser";
import useLogout from "../hooks/useLogout";
import useNavLinks from "../hooks/useNavLinks";

const Sidebar = () => {
  const { authUser } = useAuthUser();
  const { logoutMutation, isPending } = useLogout();
  const links = useNavLinks();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-base-content/10 bg-base-200 lg:flex">
      <Link to="/" aria-label="Streamify home" className="flex h-16 items-center px-5">
        <Logo />
      </Link>

      <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto p-3">
        {links.map(({ to, label, icon, count, countLabel, isActive }) => (
          <Link
            key={to}
            to={to}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors ${
              isActive ? "bg-primary text-primary-content" : "hover:bg-base-content/10"
            }`}
          >
            {icon}
            {label}
            <CountBadge count={count} label={countLabel} className="ml-auto ring-1 ring-base-200" />
          </Link>
        ))}
      </nav>

      <div className="space-y-2 border-t border-base-content/10 p-3">
        <Link to="/profile" className="flex items-center gap-3 rounded-lg p-2 hover:bg-base-content/10">
          <Avatar src={authUser?.profilePic} name={authUser?.fullName} size="sm" />
          <span className="min-w-0 truncate text-sm font-semibold">{authUser?.fullName}</span>
        </Link>
        <div className="flex items-center justify-between">
          <button type="button" className="btn btn-ghost px-3" onClick={() => logoutMutation()} disabled={isPending}>
            <LogOutIcon className="size-5" aria-hidden="true" />
            Log out
          </button>
          <ThemeSelector />
        </div>
      </div>
    </aside>
  );
};
export default Sidebar;
