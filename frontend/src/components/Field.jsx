import { useId } from "react";

// Label, control and hint or error, tied together for screen readers.
// `children` receives the attributes the control needs.
const Field = ({ label, hint, error, children }) => {
  const id = useId();
  const note = error || hint;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": note ? `${id}-note` : undefined,
      })}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "font-medium text-error" : "text-base-content/80"}`}>
          {note}
        </p>
      )}
    </div>
  );
};
export default Field;
