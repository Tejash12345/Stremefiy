import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { LanguagesIcon, SpellCheckIcon, XIcon } from "lucide-react";
import { useMessageInputContext } from "stream-chat-react";
import useAuthUser from "../hooks/useAuthUser";
import { getLanguageHelp } from "../lib/api";
import { capitialize, getErrorMessage } from "../lib/utils";

const MAX_LENGTH = 600; // what the server accepts

const ACTION = "flex h-11 min-w-0 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium hover:bg-base-content/10 disabled:opacity-60";

// Checks or translates the draft. The answer is only a suggestion: nothing is sent or replaced
// until the writer chooses it.
const LanguageHelper = () => {
  const { text, setText, textareaRef } = useMessageInputContext();
  const { authUser } = useAuthUser();
  const { mutate, data, error, isPending, variables, reset } = useMutation({ mutationFn: getLanguageHelp });

  const hasDraft = text.trim().length > 1;

  useEffect(() => {
    if (!hasDraft) reset(); // the message was sent or removed, and the suggestion with it
  }, [hasDraft, reset]);

  if (!hasDraft) return null;

  const isTooLong = text.length > MAX_LENGTH;
  const isUnchanged = data?.text === variables?.text.trim();
  const isOutdated = data && variables.text !== text; // using it would drop what was typed since
  const ask = (request) => mutate({ ...request, text });

  const applySuggestion = () => {
    setText(data.text);
    reset();
    textareaRef.current?.focus();
  };

  return (
    <div className="border-t border-base-content/10 bg-base-200 px-2 pt-1">
      {(data || error) && (
        <div role="status" className="m-1 rounded-lg border border-base-content/15 bg-base-100 py-1 pl-4 pr-1">
          <div className="flex items-start gap-2">
            <div className="max-h-36 min-w-0 flex-1 overflow-y-auto py-2">
              <p className="whitespace-pre-wrap break-words">
                {error ? getErrorMessage(error) : isUnchanged ? "No mistakes found." : data.text}
              </p>
              {data?.note && !isUnchanged && <p className="mt-1.5 text-sm text-base-content/80">{data.note}</p>}
            </div>
            <button type="button" className="btn btn-circle btn-ghost h-11 min-h-11 w-11" onClick={reset} aria-label="Close suggestion">
              <XIcon className="size-5" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-3 pb-1 pr-1">
            <p className="text-xs text-base-content/80">
              {data && "Made by AI, only you see this."}
              {isOutdated && " You have changed your message, so check it again."}
            </p>
            {error ? (
              <button type="button" className="btn btn-outline h-11 min-h-11" onClick={() => ask(variables)} disabled={isTooLong}>
                Try again
              </button>
            ) : (
              !isUnchanged &&
              !isOutdated && (
                <button type="button" className="btn btn-primary h-11 min-h-11" onClick={applySuggestion}>
                  Use this
                </button>
              )
            )}
          </div>
        </div>
      )}

      <div className="flex items-center" role="group" aria-label="Language helper">
        <button type="button" className={ACTION} onClick={() => ask({ task: "grammar" })} disabled={isPending || isTooLong}>
          <SpellCheckIcon className="size-4 shrink-0" aria-hidden="true" />
          Check grammar
        </button>
        {[
          { to: "learning", language: authUser.learningLanguage },
          { to: "native", language: authUser.nativeLanguage },
        ].map(({ to, language }) => (
          <button
            key={to}
            type="button"
            className={ACTION}
            onClick={() => ask({ task: "translate", to })}
            disabled={isPending || isTooLong}
            aria-label={`Translate to ${capitialize(language)}`}
          >
            <LanguagesIcon className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{capitialize(language)}</span>
          </button>
        ))}
        {isPending && <span className="loading loading-spinner loading-xs ml-2 shrink-0" role="status" aria-label="Working" />}
      </div>
      <p className="px-2.5 pb-1 text-xs text-base-content/80">
        {isTooLong ? `Works for up to ${MAX_LENGTH} characters.` : "Sends your draft to an AI service when you tap one."}
      </p>
    </div>
  );
};
export default LanguageHelper;
