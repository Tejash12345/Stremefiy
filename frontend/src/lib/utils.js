export const capitialize = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : "");

// error.response is undefined when the server could not be reached, and its body is not always JSON
export const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  (error?.response
    ? "Something went wrong. Please try again."
    : "Could not reach the server. Please check your connection.");

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (date) => new Date(date).setHours(0, 0, 0, 0);

// For lists: "5:02 PM", "Yesterday", "Tue", "Mar 12"
export const formatListTime = (date) => {
  const days = Math.round((startOfDay(Date.now()) - startOfDay(date)) / DAY);

  if (days <= 0) return new Date(date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (days === 1) return "Yesterday";
  if (days < 7) return new Date(date).toLocaleDateString("en-US", { weekday: "short" });
  return new Date(date).toLocaleDateString("en-US", { day: "numeric", month: "short" });
};

// For sentences: "just now", "5 minutes ago", "3 days ago"
export const formatTimeAgo = (date) => {
  const minutes = Math.round((Date.now() - new Date(date)) / 60000);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (minutes < 1) return "just now";
  if (minutes < 60) return formatter.format(-minutes, "minute");
  if (minutes < 24 * 60) return formatter.format(-Math.round(minutes / 60), "hour");
  if (minutes < 30 * 24 * 60) return formatter.format(-Math.round(minutes / (24 * 60)), "day");
  return new Date(date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
};

export const formatDuration = (seconds) =>
  seconds < 60 ? `${seconds} sec` : `${Math.floor(seconds / 60)} min${seconds % 60 ? ` ${seconds % 60} sec` : ""}`;
