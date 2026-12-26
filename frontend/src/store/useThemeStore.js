import { create } from "zustand";

const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  // the browser bar on phones takes the colour of the app's own bars
  const probe = document.createElement("div");
  probe.className = "bg-base-200 hidden";
  document.body.append(probe);
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(probe).backgroundColor;
  probe.remove();
};

const savedTheme = localStorage.getItem("streamify-theme") || "coffee";
applyTheme(savedTheme);

export const useThemeStore = create((set) => ({
  theme: savedTheme,
  setTheme: (theme) => {
    localStorage.setItem("streamify-theme", theme);
    applyTheme(theme);
    set({ theme });
  },
}));
