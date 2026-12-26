import { useState } from "react";

// The service that gave every early account its picture no longer exists
const isUsable = (src) => Boolean(src) && !src.includes("avatar.iran.liara.run");

const getInitials = (name = "") => {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 && words.at(-1)].map((word) => (word ? [...word][0].toUpperCase() : "")).join("");
};

// The same person always gets the same colour
const getHue = (name = "") => [...name].reduce((hash, letter) => (hash * 31 + letter.codePointAt(0)) % 360, 7);

const SIZES = {
  sm: "size-9 text-sm",
  md: "size-12 text-base",
  lg: "size-14 text-lg",
  xl: "size-28 text-4xl",
};

const Avatar = ({ src, name, size = "md", online = false, className = "" }) => {
  const [failedSrc, setFailedSrc] = useState(null);

  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <span
        aria-hidden="true"
        className={`${SIZES[size]} flex items-center justify-center overflow-hidden rounded-full font-semibold text-white select-none`}
        style={{ backgroundColor: `hsl(${getHue(name)} 35% 38%)` }}
      >
        {isUsable(src) && src !== failedSrc ? (
          <img src={src} alt="" className="size-full object-cover" onError={() => setFailedSrc(src)} />
        ) : (
          getInitials(name)
        )}
      </span>
      {online && (
        <span className="absolute bottom-0 right-0 size-3 rounded-full bg-success ring-2 ring-base-100">
          <span className="sr-only">Online</span>
        </span>
      )}
    </span>
  );
};
export default Avatar;
