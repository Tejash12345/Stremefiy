import { CheckIcon } from "lucide-react";
import LanguageFlag from "./LanguageFlag";
import { capitialize } from "../lib/utils";

const Side = ({ label, language, matches, matchHint }) => (
  <div className={`min-w-0 flex-1 px-3 py-2 ${matches ? "bg-primary/15" : ""}`}>
    <dt className="flex items-center gap-1 text-xs text-base-content/80">
      {label}
      {matches && (
        <>
          <CheckIcon className="size-3.5 text-primary" aria-hidden="true" />
          <span className="sr-only">({matchHint})</span>
        </>
      )}
    </dt>
    <dd className="mt-0.5 flex items-center gap-2 font-medium">
      <LanguageFlag language={language} />
      <span className="truncate">{capitialize(language)}</span>
    </dd>
  </div>
);

// What someone speaks next to what they learn. The half that fits the viewer is highlighted.
const LanguagePair = ({ person, match }) => (
  <dl className="flex divide-x divide-base-content/10 overflow-hidden rounded-lg border border-base-content/10">
    <Side
      label="Speaks"
      language={person.nativeLanguage}
      matches={match === "mutual" || match === "speaks"}
      matchHint="the language you are learning"
    />
    <Side
      label="Learning"
      language={person.learningLanguage}
      matches={match === "mutual" || match === "learns"}
      matchHint="your language"
    />
  </dl>
);
export default LanguagePair;
