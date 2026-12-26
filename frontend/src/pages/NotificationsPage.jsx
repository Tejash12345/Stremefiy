import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { BellIcon } from "lucide-react";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import useFriendRequests from "../hooks/useFriendRequests";
import useRequestActions from "../hooks/useRequestActions";
import { getOutgoingFriendReqs } from "../lib/api";
import { capitialize, formatTimeAgo } from "../lib/utils";

const Section = ({ title, children }) => (
  <section>
    <h2 className="mb-3 text-lg font-semibold">{title}</h2>
    <ul className="divide-y divide-base-content/10 rounded-xl border border-base-content/10 bg-base-200">
      {children}
    </ul>
  </section>
);

const Row = ({ person, date, text, children }) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
    <div className="flex min-w-0 flex-1 basis-60 items-center gap-3">
      <Avatar src={person.profilePic} name={person.fullName} />
      <div className="min-w-0">
        <h3 className="truncate font-semibold">{person.fullName}</h3>
        <p className="text-sm text-base-content/80">
          {text}
          <span className="block">{formatTimeAgo(date)}</span>
        </p>
      </div>
    </div>
    <div className="flex w-full gap-2 sm:w-auto">{children}</div>
  </li>
);

const languagesOf = (person) =>
  person.nativeLanguage &&
  `Speaks ${capitialize(person.nativeLanguage)}, learning ${capitialize(person.learningLanguage)}`;

const NotificationsPage = () => {
  const { incomingRequests, acceptedRequests, isLoading } = useFriendRequests();
  const { data: sentRequests = [] } = useQuery({
    queryKey: ["outgoingFriendReqs"],
    queryFn: getOutgoingFriendReqs,
  });
  const { acceptRequest, removeRequest, pendingId } = useRequestActions();

  const isEmpty = incomingRequests.length + acceptedRequests.length + sentRequests.length === 0;
  const latestAccepted = [...acceptedRequests].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Notifications</h1>

      {isLoading ? (
        <div className="space-y-3" aria-hidden="true">
          {[1, 2, 3].map((item) => (
            <div key={item} className="skeleton h-20 rounded-xl bg-base-200" />
          ))}
        </div>
      ) : isEmpty ? (
        <EmptyState
          icon={BellIcon}
          title="No notifications yet"
          action={
            <Link to="/" className="btn btn-primary">
              Find language partners
            </Link>
          }
        >
          Friend requests you receive or send will appear here.
        </EmptyState>
      ) : (
        <>
          {incomingRequests.length > 0 && (
            <Section title="Friend requests">
              {incomingRequests.map(({ _id, sender, createdAt }) => (
                <Row key={_id} person={sender} date={createdAt} text={languagesOf(sender)}>
                  <button
                    type="button"
                    className="btn btn-primary flex-1 sm:flex-none"
                    onClick={() => acceptRequest(_id)}
                    disabled={pendingId === _id}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost flex-1 sm:flex-none"
                    onClick={() => removeRequest(_id)}
                    disabled={pendingId === _id}
                  >
                    Decline
                  </button>
                </Row>
              ))}
            </Section>
          )}

          {sentRequests.length > 0 && (
            <Section title="Waiting for an answer">
              {sentRequests.map(({ _id, recipient, createdAt }) => (
                <Row key={_id} person={recipient} date={createdAt} text={languagesOf(recipient)}>
                  <button
                    type="button"
                    className="btn btn-ghost flex-1 sm:flex-none"
                    onClick={() => removeRequest(_id)}
                    disabled={pendingId === _id}
                  >
                    Cancel request
                  </button>
                </Row>
              ))}
            </Section>
          )}

          {latestAccepted.length > 0 && (
            <Section title="New connections">
              {latestAccepted.map(({ _id, recipient, updatedAt }) => (
                <Row key={_id} person={recipient} date={updatedAt} text="Accepted your friend request">
                  <Link to={`/chat/${recipient._id}`} className="btn btn-outline flex-1 sm:flex-none">
                    Message
                  </Link>
                </Row>
              ))}
            </Section>
          )}
        </>
      )}
    </div>
  );
};
export default NotificationsPage;
