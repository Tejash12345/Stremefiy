import { Link } from "react-router";
import CountBadge from "./CountBadge";
import useNavLinks from "../hooks/useNavLinks";

// The sidebar is hidden on phones and tablets, so the same links sit at the bottom there
const MobileNav = () => {
  const links = useNavLinks();

  return (
    <nav
      aria-label="Main"
      className="flex border-t border-base-content/10 bg-base-200 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {links.map(({ to, label, icon, count, countLabel, isActive }) => (
        <Link
          key={to}
          to={to}
          aria-current={isActive ? "page" : undefined}
          className={`flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs -outline-offset-2 ${
            isActive ? "font-semibold" : "text-base-content/80"
          }`}
        >
          <span
            className={`relative rounded-full px-4 py-1 transition-colors ${
              isActive ? "bg-primary text-primary-content" : ""
            }`}
          >
            {icon}
            <CountBadge count={count} label={countLabel} className="absolute -right-1 -top-1 ring-2 ring-base-200" />
          </span>
          {label}
        </Link>
      ))}
    </nav>
  );
};
export default MobileNav;
