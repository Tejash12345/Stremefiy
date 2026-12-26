import { ArrowLeftRightIcon, CheckIcon, ClockIcon, MapPinIcon, UserPlusIcon } from "lucide-react";
import Avatar from "./Avatar";
import LanguagePair from "./LanguagePair";

const MATCH_LABELS = {
  mutual: "You can teach each other",
  speaks: "Speaks the language you are learning",
  learns: "Is learning your language",
};

const PartnerCard = ({ partner, actions }) => {
  const { fullName, profilePic, location, bio, match, request } = partner;
  const { sendRequest, acceptRequest, removeRequest, pendingId } = actions;
  const isPending = pendingId !== null && (pendingId === partner._id || pendingId === request?._id);

  return (
    <li className="flex flex-col gap-4 rounded-xl border border-base-content/10 bg-base-200 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <Avatar src={profilePic} name={fullName} size="lg" />
        <div className="min-w-0">
          <h3 className="line-clamp-2 break-words font-semibold leading-snug">{fullName}</h3>
          {location && (
            <p className="mt-0.5 flex items-center gap-1 text-sm text-base-content/80">
              <MapPinIcon className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{location}</span>
            </p>
          )}
        </div>
      </div>

      <div>
        <LanguagePair person={partner} match={match} />
        {match && (
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium">
            {match === "mutual" && <ArrowLeftRightIcon className="size-4 text-primary" aria-hidden="true" />}
            {MATCH_LABELS[match]}
          </p>
        )}
      </div>

      {bio && <p className="line-clamp-4 break-words text-sm text-base-content/80">{bio}</p>}

      <div className="mt-auto">
        {!request && (
          <button type="button" className="btn btn-primary w-full" onClick={() => sendRequest(partner._id)} disabled={isPending}>
            <UserPlusIcon className="size-5" aria-hidden="true" />
            Send friend request
          </button>
        )}
        {request?.isMine && (
          <div className="flex items-center gap-2">
            <span className="flex min-w-0 flex-1 items-center gap-2 text-sm">
              <ClockIcon className="size-4 shrink-0" aria-hidden="true" />
              Request sent
            </span>
            <button type="button" className="btn btn-ghost" onClick={() => removeRequest(request._id)} disabled={isPending}>
              Cancel
            </button>
          </div>
        )}
        {request && !request.isMine && (
          <button type="button" className="btn btn-primary w-full" onClick={() => acceptRequest(request._id)} disabled={isPending}>
            <CheckIcon className="size-5" aria-hidden="true" />
            Accept friend request
          </button>
        )}
      </div>
    </li>
  );
};
export default PartnerCard;
