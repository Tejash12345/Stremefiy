import { LoaderIcon } from "lucide-react";

function ChatLoader() {
  return (
    <div role="status" className="m-auto flex flex-col items-center p-4">
      <LoaderIcon className="size-8 animate-spin text-primary" aria-hidden="true" />
      <p className="mt-3 text-base-content/80">Connecting to chat...</p>
    </div>
  );
}

export default ChatLoader;
