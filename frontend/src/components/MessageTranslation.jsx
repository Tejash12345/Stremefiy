import { useTranslationStore } from "../store/useTranslationStore";

const MessageTranslation = ({ message }) => {
  const entry = useTranslationStore((state) => state.entries[message.id]);
  const translate = useTranslationStore((state) => state.translate);
  const dismiss = useTranslationStore((state) => state.dismiss);
  if (!entry) return null;

  return (
    <div
      role="status"
      className="my-1 max-w-[min(30rem,85%)] rounded-lg border border-base-content/15 bg-base-100 px-4 py-2 text-sm"
    >
      {entry.isLoading ? (
        <p className="flex items-center gap-2 py-1">
          <span className="loading loading-spinner loading-xs" aria-hidden="true" />
          Translating...
        </p>
      ) : (
        <>
          <p className="whitespace-pre-wrap break-words text-[0.9375rem]">{entry.text || entry.error}</p>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-base-content/80">{entry.text && "Made by AI, only you see this"}</p>
            <div className="-mr-2 flex">
              {entry.error && (
                <button type="button" className="h-11 px-2 font-medium" onClick={() => translate(message)}>
                  Try again
                </button>
              )}
              <button type="button" className="h-11 px-2 font-medium" onClick={() => dismiss(message.id)}>
                Hide
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
export default MessageTranslation;
