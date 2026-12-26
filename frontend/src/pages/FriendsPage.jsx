import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getUserFriends } from "../lib/api";
import FriendCard from "../components/FriendCard";
import NoFriendsFound from "../components/NoFriendsFound";

const FriendsPage = () => {
  const { data: friends = [], isLoading } = useQuery({
    queryKey: ["friends"],
    queryFn: getUserFriends,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filterLanguage, setFilterLanguage] = useState("all");
  const [sortCriteria, setSortCriteria] = useState("name");
  const [page, setPage] = useState(1);
  const friendsPerPage = 6;

  const uniqueLanguages = useMemo(() => {
    const langs = new Set(friends.map((f) => f.nativeLanguage));
    return ["all", ...langs];
  }, [friends]);

  const filteredFriends = useMemo(() => {
    return friends
      .filter((f) =>
        f.fullName.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .filter((f) =>
        filterLanguage === "all" ? true : f.nativeLanguage === filterLanguage
      )
      .sort((a, b) => {
        if (sortCriteria === "name") {
          return a.fullName.localeCompare(b.fullName);
        }
        if (sortCriteria === "language") {
          return a.nativeLanguage.localeCompare(b.nativeLanguage);
        }
        return 0;
      });
  }, [friends, searchTerm, filterLanguage, sortCriteria]);

  const paginatedFriends = useMemo(() => {
    const startIndex = (page - 1) * friendsPerPage;
    return filteredFriends.slice(startIndex, startIndex + friendsPerPage);
  }, [filteredFriends, page]);

  const totalPages = Math.max(1, Math.ceil(filteredFriends.length / friendsPerPage));

  const handleNextPage = () => {
    if (page < totalPages) {
      setPage((prev) => prev + 1);
    }
  };

  const handlePreviousPage = () => {
    if (page > 1) {
      setPage((prev) => prev - 1);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            My Friends ({filteredFriends.length})
          </h2>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="input input-bordered w-full sm:w-64"
            />
            <select
              value={filterLanguage}
              onChange={(e) => {
                setFilterLanguage(e.target.value);
                setPage(1);
              }}
              className="select select-bordered w-full sm:w-48"
            >
              {uniqueLanguages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === "all" ? "All Languages" : lang}
                </option>
              ))}
            </select>
            <select
              value={sortCriteria}
              onChange={(e) => setSortCriteria(e.target.value)}
              className="select select-bordered w-full sm:w-48"
            >
              <option value="name">Sort by Name</option>
              <option value="language">Sort by Language</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg" />
          </div>
        ) : friends.length === 0 ? (
          <NoFriendsFound />
        ) : filteredFriends.length === 0 ? (
          <p className="text-center opacity-70 py-12">No friends match your search.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {paginatedFriends.map((friend) => (
              <FriendCard key={friend._id} friend={friend} />
            ))}
          </div>
        )}

        <div className="flex justify-center gap-4 py-6">
          <button
            onClick={handlePreviousPage}
            disabled={page === 1}
            className="btn btn-outline"
          >
            Previous
          </button>
          <span className="text-lg">Page {page} of {totalPages}</span>
          <button
            onClick={handleNextPage}
            disabled={page >= totalPages}
            className="btn btn-outline"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default FriendsPage;
