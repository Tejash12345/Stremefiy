import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

const PasswordInput = (props) => {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOffIcon : EyeIcon;

  return (
    <div className="relative">
      <input {...props} type={isVisible ? "text" : "password"} className="input input-bordered w-full pr-12" />
      <button
        type="button"
        className="btn btn-circle btn-ghost absolute right-0 top-0"
        onClick={() => setIsVisible(!isVisible)}
        aria-label={isVisible ? "Hide password" : "Show password"}
      >
        <Icon className="size-5" />
      </button>
    </div>
  );
};
export default PasswordInput;
