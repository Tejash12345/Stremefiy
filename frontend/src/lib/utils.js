export const capitialize = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : "");

// error.response is undefined when the server could not be reached, and its body is not always JSON
export const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  (error?.response
    ? "Something went wrong. Please try again."
    : "Could not reach the server. Please check your connection.");

const FALLBACK_AVATAR =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#94a3b8"><rect width="24" height="24" fill="#334155"/><circle cx="12" cy="9" r="4"/><path d="M4 22a8 8 0 0 1 16 0z"/></svg>'
  );

// onError handler for profile pictures: they come from an external avatar service that can be down
export const showFallbackAvatar = (event) => {
  if (event.currentTarget.src !== FALLBACK_AVATAR) event.currentTarget.src = FALLBACK_AVATAR;
};
