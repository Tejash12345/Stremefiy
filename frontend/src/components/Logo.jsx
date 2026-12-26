import { ShipWheelIcon } from "lucide-react";

const Logo = ({ className = "" }) => (
  <span className={`flex items-center gap-2.5 ${className}`}>
    <ShipWheelIcon className="size-8 text-primary" aria-hidden="true" />
    <span className="font-mono text-2xl font-bold tracking-wide">Streamify</span>
  </span>
);
export default Logo;
