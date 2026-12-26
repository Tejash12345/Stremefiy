import { useEffect, useRef } from "react";
import { XIcon } from "lucide-react";

// The browser's own modal: keeps the focus inside and closes with Escape
const Dialog = ({ title, onClose, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className="modal modal-bottom sm:modal-middle" aria-label={title} onClose={onClose}>
      <div className="modal-box flex max-h-[85dvh] flex-col p-0">
        <div className="flex items-center justify-between py-2 pl-5 pr-2">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            type="button"
            className="btn btn-circle btn-ghost"
            onClick={() => ref.current.close()}
            aria-label="Close"
          >
            <XIcon className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button tabIndex={-1}>Close</button>
      </form>
    </dialog>
  );
};
export default Dialog;
