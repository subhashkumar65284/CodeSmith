import { useState, useEffect } from "react";
import { ArrowLeft, Search, Check } from "lucide-react";
import { useNavigate } from "react-router";
import axiosClient from "../utils/axiosClient";

export default function AdminDeleteProblem() {
  const navigate = useNavigate();
  const [problemId, setProblemId] = useState("");
  const [selectedTitle, setSelectedTitle] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const searchProblems = async (query) => {
    setIsSearching(true);
    try {
      const response = await axiosClient.get("problem/", {
        params: { search: query, limit: 5 },
      });
      setSearchResults(response.data.problems || []);
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim()) {
        searchProblems(searchTerm);
      } else {
        setSearchResults([]);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const selectProblem = (prob) => {
    setProblemId(prob._id);
    setSelectedTitle(prob.title || "");
    setSearchTerm("");
    setSearchResults([]);
    setSubmitError("");
    setSuccess(false);
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!problemId) {
      setSubmitError("Please select a problem to delete.");
      return;
    }

    if (
      !window.confirm(
        "Are you sure you want to delete this problem? This action cannot be undone."
      )
    ) {
      return;
    }

    setIsDeleting(true);
    setSubmitError("");
    setSuccess(false);

    try {
      const response = await axiosClient.delete(`problem/admin/${problemId}`);

      if (response.status === 200) {
        setSuccess(true);
        setTimeout(() => navigate("/admin"), 2000);
      }
    } catch (error) {
      setSubmitError(
        error.response?.data || "An error occurred while deleting the problem."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="w-full flex-1 bg-[#0B0C0E] text-[#E8E6E1]">
      <div className="max-w-[520px] mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-6">
        <button
          type="button"
          onClick={() => navigate("/admin")}
          className="inline-flex items-center gap-1.5 text-[13px] text-[#7A7D84] hover:text-[#E8E6E1] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back to dashboard</span>
        </button>

        <div className="bg-[#111215] border border-[#24272D] rounded-[10px] p-6 space-y-6">
          <div className="space-y-1">
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#E5705F]">
              Danger zone
            </div>
            <h1 className="text-[22px] leading-[28px] font-semibold text-[#E8E6E1]">
              Delete problem
            </h1>
            <p className="text-[13.5px] text-[#7A7D84]">
              Search for a problem to permanently remove it.
            </p>
          </div>

          {submitError && (
            <div className="border-l-2 border-[#E5705F] bg-[#17191D] px-3.5 py-2.5 text-[13px] text-[#E5705F]">
              {typeof submitError === "string"
                ? submitError
                : "Error deleting problem."}
            </div>
          )}

          {success && (
            <div className="border-l-2 border-[#5BB98C] bg-[#17191D] px-3.5 py-2.5 text-[13px] text-[#5BB98C]">
              Problem deleted. Redirecting to dashboard...
            </div>
          )}

          <form onSubmit={handleDelete} className="space-y-5">
            <div className="space-y-1.5 relative">
              <label className="block text-[12px] font-medium text-[#A3A5AB]">
                Search problem
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#7A7D84] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-[40px] bg-[#0B0C0E] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] pl-9 pr-4 text-[13.5px] text-[#E8E6E1] placeholder:text-[#7A7D84] focus:outline-none"
                  placeholder="Type problem title..."
                />
              </div>

              {searchTerm.trim() && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#17191D] border border-[#31353C] rounded-[6px] popover-shadow overflow-hidden z-20 max-h-60 overflow-y-auto">
                  {isSearching ? (
                    <div className="p-3.5 text-[13px] text-[#7A7D84]">
                      Searching...
                    </div>
                  ) : searchResults.length > 0 ? (
                    searchResults.map((prob) => (
                      <div
                        key={prob._id}
                        onClick={() => selectProblem(prob)}
                        className="px-3.5 py-2.5 hover:bg-[#1E2126] border-b border-[#24272D] last:border-b-0 cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <div className="text-[13.5px] font-medium text-[#E8E6E1]">
                            {prob.title}
                          </div>
                          <div className="font-mono text-[11px] text-[#7A7D84] capitalize">
                            {prob.difficulty}
                          </div>
                        </div>
                        {problemId === prob._id && (
                          <Check
                            className="w-4 h-4 text-[#E5705F]"
                            strokeWidth={1.75}
                          />
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="p-3.5 text-[13px] text-[#7A7D84]">
                      No problems found.
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-[#0B0C0E] border border-[#24272D] rounded-[6px] px-3.5 py-3 space-y-1">
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
                Selected problem
              </div>
              {problemId ? (
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="text-[#E8E6E1] font-medium truncate">
                    {selectedTitle}
                  </span>
                  <span className="font-mono text-[11.5px] text-[#7A7D84] shrink-0">
                    {problemId}
                  </span>
                </div>
              ) : (
                <div className="font-mono text-[12px] text-[#7A7D84]">None</div>
              )}
            </div>

            <button
              type="submit"
              disabled={isDeleting || !problemId}
              className="w-full h-[38px] rounded-[6px] bg-transparent hover:bg-[#E5705F]/10 border border-[#E5705F] disabled:opacity-40 text-[#E5705F] text-[13px] font-medium flex justify-center items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {isDeleting && (
                <span className="inline-block w-3 h-3 rounded-full border border-[#E5705F]/30 border-t-[#E5705F] animate-spin" />
              )}
              <span>{isDeleting ? "Deleting..." : "Delete problem"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
