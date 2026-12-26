import { useCallback } from "react";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { SearchXIcon, UsersIcon, WifiOffIcon } from "lucide-react";
import EmptyState from "../components/EmptyState";
import FriendStrip from "../components/FriendStrip";
import PartnerCard from "../components/PartnerCard";
import PartnerFilters from "../components/PartnerFilters";
import useAuthUser from "../hooks/useAuthUser";
import useRequestActions from "../hooks/useRequestActions";
import { getPartners } from "../lib/api";
import { capitialize, getErrorMessage } from "../lib/utils";

const GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

const HomePage = () => {
  const { authUser } = useAuthUser();
  const actions = useRequestActions();

  // The filters live in the address, so going back to this page keeps them
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = {
    q: searchParams.get("q") || "",
    speaks: searchParams.get("speaks") || "",
    learning: searchParams.get("learning") || "",
    match: searchParams.get("match") || "",
  };
  const hasFilters = Object.values(filters).some(Boolean);

  const changeFilters = useCallback(
    (changes) =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [name, value] of Object.entries(changes)) {
            if (value) next.set(name, value);
            else next.delete(name);
          }
          return next;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  const { data, error, isLoading, isPlaceholderData, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["partners", filters],
      queryFn: ({ pageParam }) => getPartners({ ...filters, page: pageParam }),
      initialPageParam: 1,
      getNextPageParam: ({ page, pages }) => (page < pages ? page + 1 : undefined),
      placeholderData: keepPreviousData,
    });

  // someone who joins between two pages moves the others along, so a person can arrive twice
  const partners = [
    ...new Map(data?.pages.flatMap((page) => page.partners).map((partner) => [partner._id, partner])).values(),
  ];
  const total = data?.pages[0].total;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <section aria-labelledby="friends-title">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="friends-title" className="text-lg font-semibold">
            Your friends
          </h2>
          <Link to="/friends" className="link-hover link flex h-11 items-center text-sm font-medium">
            All chats
          </Link>
        </div>
        <FriendStrip />
      </section>

      <section aria-labelledby="partners-title">
        <h1 id="partners-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          Meet new learners
        </h1>
        <p className="mb-5 mt-1 text-base-content/80">
          You speak {capitialize(authUser.nativeLanguage)} and are learning {capitialize(authUser.learningLanguage)}.
          Your best matches come first.
        </p>

        <PartnerFilters filters={filters} onChange={changeFilters} />

        <div className="mb-2 mt-1 flex h-12 items-center text-sm">
          <label className="flex h-full cursor-pointer items-center gap-3 pr-3">
            <input
              type="checkbox"
              className="toggle toggle-primary"
              checked={filters.match === "good"}
              onChange={(e) => changeFilters({ match: e.target.checked ? "good" : "" })}
            />
            Speaks what I learn
          </label>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-ghost px-3"
              onClick={() => changeFilters({ q: "", speaks: "", learning: "", match: "" })}
              aria-label="Clear filters"
            >
              Clear
            </button>
          )}
          <p role="status" className="ml-auto shrink-0 text-base-content/80">
            {total !== undefined && !error && `${total} ${total === 1 ? "person" : "people"}`}
          </p>
        </div>

        {error ? (
          <EmptyState
            icon={WifiOffIcon}
            title="The list could not be loaded"
            action={
              <button type="button" className="btn btn-primary" onClick={() => refetch()}>
                Try again
              </button>
            }
          >
            {getErrorMessage(error)}
          </EmptyState>
        ) : isLoading ? (
          <div className={GRID} aria-hidden="true">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="skeleton h-72 rounded-xl bg-base-200" />
            ))}
          </div>
        ) : partners.length === 0 ? (
          hasFilters ? (
            <EmptyState icon={SearchXIcon} title="Nobody matches these filters">
              Try another language or a shorter search.
            </EmptyState>
          ) : (
            <EmptyState icon={UsersIcon} title="You have met everyone here">
              New people appear here as soon as they join.
            </EmptyState>
          )
        ) : (
          <>
            <ul className={`${GRID} transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
              {partners.map((partner) => (
                <PartnerCard key={partner._id} partner={partner} actions={actions} />
              ))}
            </ul>
            {hasNextPage && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
                  Show more people
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default HomePage;
