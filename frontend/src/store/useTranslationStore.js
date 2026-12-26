import { create } from "zustand";
import { getLanguageHelp } from "../lib/api";
import { getErrorMessage } from "../lib/utils";

// Translations of received messages, kept in this browser tab only
export const useTranslationStore = create((set) => {
  const setEntry = (id, entry) => set((state) => ({ entries: { ...state.entries, [id]: entry } }));

  return {
    entries: {}, // by message id: { isLoading } or { text } or { error }
    translate: async ({ id, text }) => {
      setEntry(id, { isLoading: true });
      try {
        const answer = await getLanguageHelp({ task: "translate", to: "native", text });
        setEntry(id, { text: answer.text });
      } catch (error) {
        setEntry(id, { error: getErrorMessage(error) });
      }
    },
    dismiss: (id) => setEntry(id, undefined),
  };
});
