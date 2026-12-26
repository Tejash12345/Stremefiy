import { LoaderIcon } from "lucide-react";

const PageLoader = () => (
  <div role="status" className="flex h-dvh items-center justify-center">
    <LoaderIcon className="size-10 animate-spin text-primary" aria-hidden="true" />
    <span className="sr-only">Loading</span>
  </div>
);
export default PageLoader;
