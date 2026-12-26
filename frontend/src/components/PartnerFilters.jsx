import { useEffect, useState } from "react";
import { SearchIcon } from "lucide-react";
import { LANGUAGES } from "../constants";
import { capitialize } from "../lib/utils";

const LanguageFilter = ({ label, value, onChange }) => (
  <select
    aria-label={label}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={`select select-bordered w-full min-w-0 ${value ? "border-primary" : ""}`}
  >
    <option value="">{label}: any</option>
    {LANGUAGES.map((language) => (
      <option key={language} value={language}>
        {label}: {capitialize(language)}
      </option>
    ))}
  </select>
);

const PartnerFilters = ({ filters, onChange }) => {
  const [text, setText] = useState(filters.q);
  const [appliedText, setAppliedText] = useState(filters.q);

  // "Clear filters" and the back button change the search from outside
  if (filters.q !== appliedText) {
    setAppliedText(filters.q);
    setText(filters.q);
  }

  // search once the typing pauses
  useEffect(() => {
    if (text.trim() === filters.q) return;
    const timeout = setTimeout(() => {
      setAppliedText(text.trim());
      onChange({ q: text.trim() });
    }, 350);
    return () => clearTimeout(timeout);
  }, [text, filters.q, onChange]);

  return (
    <div role="search" className="grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1fr)_13rem_13rem]">
      <label className="input input-bordered col-span-2 flex items-center gap-2 md:col-span-1">
        <SearchIcon className="size-5 shrink-0 text-base-content/80" aria-hidden="true" />
        <input
          type="search"
          className="min-w-0 grow"
          placeholder="Name, city or language"
          aria-label="Search language partners"
          maxLength={60}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <LanguageFilter label="Speaks" value={filters.speaks} onChange={(speaks) => onChange({ speaks })} />
      <LanguageFilter label="Learning" value={filters.learning} onChange={(learning) => onChange({ learning })} />
    </div>
  );
};
export default PartnerFilters;
