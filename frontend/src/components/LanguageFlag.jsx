import { LANGUAGE_TO_FLAG } from "../constants";

const LanguageFlag = ({ language }) => {
  const countryCode = LANGUAGE_TO_FLAG[language?.toLowerCase()];
  if (!countryCode) return null;

  return (
    <img
      src={`https://flagcdn.com/24x18/${countryCode}.png`}
      alt=""
      width="20"
      height="15"
      loading="lazy"
      className="h-[15px] w-5 shrink-0 rounded-sm"
      onError={(event) => (event.currentTarget.hidden = true)}
    />
  );
};
export default LanguageFlag;
