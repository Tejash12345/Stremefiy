import { Link } from "react-router";
import Logo from "./Logo";
import ThemeSelector from "./ThemeSelector";

// Phones and tablets only: on large screens the sidebar holds all of this
const Navbar = () => (
  <header className="flex min-h-14 shrink-0 items-center justify-between border-b border-base-content/10 bg-base-200 pl-4 pr-1 pt-[env(safe-area-inset-top)] sm:pl-6 lg:hidden">
    <Link to="/" aria-label="Streamify home" className="flex h-11 items-center">
      <Logo />
    </Link>
    <ThemeSelector />
  </header>
);
export default Navbar;
