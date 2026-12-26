import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { CameraIcon } from "lucide-react";
import Avatar from "./Avatar";
import { removeMyPhoto, uploadMyPhoto } from "../lib/api";
import { toProfilePhoto } from "../lib/photo";
import { getErrorMessage } from "../lib/utils";

// Saves right away, apart from the form around it
const PhotoPicker = ({ user, name }) => {
  const inputRef = useRef(null);
  const queryClient = useQueryClient();
  const hasPhoto = user.profilePic?.startsWith("/api/");

  const { mutate, isPending } = useMutation({
    mutationFn: async (file) => {
      if (!file) return removeMyPhoto();

      const image = await toProfilePhoto(file).catch(() => {
        throw new Error("unreadable");
      });
      return uploadMyPhoto(image);
    },
    onSuccess: (data) => queryClient.setQueryData(["authUser"], data),
    onError: (error) =>
      toast.error(
        error.message === "unreadable"
          ? "This file could not be read as a picture. Please choose a JPG or PNG."
          : getErrorMessage(error)
      ),
  });

  return (
    <div className="flex items-center gap-5">
      <Avatar src={user.profilePic} name={name} size="xl" className={isPending ? "opacity-50" : ""} />
      <div className="flex flex-col items-start gap-2">
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => inputRef.current.click()}
          disabled={isPending}
        >
          {isPending ? (
            <span className="loading loading-spinner loading-sm" aria-hidden="true" />
          ) : (
            <CameraIcon className="size-5" aria-hidden="true" />
          )}
          {hasPhoto ? "Change photo" : "Add a photo"}
        </button>
        {hasPhoto && (
          <button type="button" className="btn btn-ghost" onClick={() => mutate(null)} disabled={isPending}>
            Remove
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          aria-label="Profile photo"
          onChange={(e) => {
            const [file] = e.target.files;
            e.target.value = ""; // so that the same file can be chosen again
            if (file) mutate(file);
          }}
        />
      </div>
    </div>
  );
};
export default PhotoPicker;
