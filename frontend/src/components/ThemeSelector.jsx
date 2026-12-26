import { useState } from "react";
import { PaletteIcon } from "lucide-react";
import { useThemeStore } from "../store/useThemeStore";
import { THEMES } from "../constants";
import Dialog from "./Dialog";

const ThemeSelector = () => {
  const { theme, setTheme } = useThemeStore();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="btn btn-circle btn-ghost"
        onClick={() => setIsOpen(true)}
        aria-label="Change theme"
      >
        <PaletteIcon className="size-5" />
      </button>

      {isOpen && (
        <Dialog title="Choose a theme" onClose={() => setIsOpen(false)}>
          <div className="grid grid-cols-2 gap-2 p-0.5 min-[420px]:grid-cols-3">
            {THEMES.map(({ name, label }) => (
              <button
                key={name}
                type="button"
                data-theme={name}
                aria-pressed={theme === name}
                onClick={() => setTheme(name)}
                className={`flex min-h-14 flex-col justify-center gap-1.5 rounded-lg border border-base-content/20 px-3 py-2 text-left ${
                  theme === name ? "outline outline-2 outline-primary" : ""
                }`}
              >
                <span className="text-sm font-medium">{label}</span>
                <span className="flex gap-1" aria-hidden="true">
                  <span className="size-3 rounded-full bg-primary" />
                  <span className="size-3 rounded-full bg-secondary" />
                  <span className="size-3 rounded-full bg-accent" />
                  <span className="size-3 rounded-full bg-neutral" />
                </span>
              </button>
            ))}
          </div>
        </Dialog>
      )}
    </>
  );
};
export default ThemeSelector;
