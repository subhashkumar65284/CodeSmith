import { useEffect, useState, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router";
import axiosClient from "../utils/axiosClient";
import { Search, SlidersHorizontal, Shuffle, X, Check, ChevronLeft, ChevronRight } from "lucide-react";
import Problems from "../components/Problems";

const TOPICS = [
  "math",
  "arrays",
  "linked list",
  "hash table",
  "stack",
  "queue",
  "two pointers",
  "prefix sum",
  "trees",
  "dynamic programming",
  "tries",
  "segment trees",
  "graphs",
];

const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const STATUSES = ["All", "Solved"];

function FilterRailContent({
  filters,
  setFilters,
  onClear,
  hasActiveFilters,
  onCloseSheet,
}) {
  return (
    <div className="space-y-6">
      {/* Difficulty */}
      <div>
        <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84] mb-2.5">
          Difficulty
        </h3>
        <div className="space-y-1">
          {DIFFICULTIES.map((diff) => {
            const checked = filters.difficulty === diff;
            const dotColor =
              diff === "Easy"
                ? "bg-[#5BB98C]"
                : diff === "Medium"
                  ? "bg-[#E3B04B]"
                  : "bg-[#E5705F]";
            return (
              <label
                key={diff}
                className="flex items-center justify-between py-1 px-1.5 -mx-1.5 rounded-[4px] hover:bg-[#17191D] cursor-pointer text-[13px]"
              >
                <span className="flex items-center gap-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => {
                      setFilters((prev) => ({
                        ...prev,
                        difficulty: prev.difficulty === diff ? "All" : diff,
                        page: 1,
                      }));
                      if (onCloseSheet) onCloseSheet();
                    }}
                    className={`w-[14px] h-[14px] rounded-[3px] border flex items-center justify-center cursor-pointer ${
                      checked
                        ? "bg-[#C6F135] border-[#C6F135] text-[#0B0C0E]"
                        : "bg-transparent border-[#31353C] hover:border-[#7A7D84]"
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5" strokeWidth={2.5} />}
                  </button>
                  <span
                    className={`w-1.5 h-1.5 rounded-[1px] ${dotColor}`}
                    aria-hidden="true"
                  />
                  <span className={checked ? "text-[#E8E6E1] font-medium" : "text-[#A3A5AB]"}>
                    {diff}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Status */}
      <div className="pt-4 border-t border-[#24272D]">
        <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84] mb-2.5">
          Status
        </h3>
        <div className="space-y-1">
          {STATUSES.map((st) => {
            const checked = filters.status === st;
            return (
              <label
                key={st}
                className="flex items-center justify-between py-1 px-1.5 -mx-1.5 rounded-[4px] hover:bg-[#17191D] cursor-pointer text-[13px]"
              >
                <span className="flex items-center gap-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => {
                      setFilters((prev) => ({
                        ...prev,
                        status: st,
                        page: 1,
                      }));
                      if (onCloseSheet) onCloseSheet();
                    }}
                    className={`w-[14px] h-[14px] rounded-[3px] border flex items-center justify-center cursor-pointer ${
                      checked
                        ? "bg-[#C6F135] border-[#C6F135] text-[#0B0C0E]"
                        : "bg-transparent border-[#31353C] hover:border-[#7A7D84]"
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5" strokeWidth={2.5} />}
                  </button>
                  <span className={checked ? "text-[#E8E6E1] font-medium" : "text-[#A3A5AB]"}>
                    {st}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Topics */}
      <div className="pt-4 border-t border-[#24272D]">
        <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84] mb-2.5">
          Topics
        </h3>
        <div className="space-y-1 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
          {TOPICS.map((topic) => {
            const checked = filters.topic === topic;
            return (
              <label
                key={topic}
                className="flex items-center justify-between py-1 px-1.5 -mx-1.5 rounded-[4px] hover:bg-[#17191D] cursor-pointer text-[13px]"
              >
                <span className="flex items-center gap-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => {
                      setFilters((prev) => ({
                        ...prev,
                        topic: prev.topic === topic ? "All" : topic,
                        page: 1,
                      }));
                      if (onCloseSheet) onCloseSheet();
                    }}
                    className={`w-[14px] h-[14px] rounded-[3px] border flex items-center justify-center shrink-0 cursor-pointer ${
                      checked
                        ? "bg-[#C6F135] border-[#C6F135] text-[#0B0C0E]"
                        : "bg-transparent border-[#31353C] hover:border-[#7A7D84]"
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5" strokeWidth={2.5} />}
                  </button>
                  <span
                    className={`capitalize truncate ${
                      checked ? "text-[#E8E6E1] font-medium" : "text-[#A3A5AB]"
                    }`}
                  >
                    {topic}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {hasActiveFilters && (
        <div className="pt-4 border-t border-[#24272D]">
          <button
            type="button"
            onClick={() => {
              onClear();
              if (onCloseSheet) onCloseSheet();
            }}
            className="text-[12px] text-[#7A7D84] hover:text-[#E8E6E1] cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

function Home() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get("search") || "";
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [totalPages, setTotalPages] = useState(0);
  const [totalProblems, setTotalProblems] = useState(0);
  const [limit, setLimit] = useState(10);
  const [problems, setProblems] = useState([]);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [solvedBreakdown, setSolvedBreakdown] = useState({
    easy: 0,
    medium: 0,
    hard: 0,
    total: user?.problemSolved?.length || 0,
  });
  const [sortBy, setSortBy] = useState("default");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [filters, setFilters] = useState({
    difficulty: searchParams.get("difficulty") || "All",
    topic: searchParams.get("topic") || "All",
    page: Number(searchParams.get("page")) || 1,
    status: searchParams.get("status") || "All",
    search: initialSearch,
  });

  const searchInputRef = useRef(null);

  // "/" shortcut to focus search, Esc to close sheet or blur
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileFilterOpen(false);
        searchInputRef.current?.blur();
      }
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          document.activeElement?.tagName
        ) &&
        !document.activeElement?.isContentEditable
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => {
        if (prev.search === searchTerm) return prev;
        return { ...prev, search: searchTerm, page: 1 };
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Keep filters shareable in URL
  useEffect(() => {
    const next = new URLSearchParams();
    if (filters.difficulty !== "All") next.set("difficulty", filters.difficulty);
    if (filters.topic !== "All") next.set("topic", filters.topic);
    if (filters.status !== "All") next.set("status", filters.status);
    if (filters.search) next.set("search", filters.search);
    if (filters.page > 1) next.set("page", String(filters.page));
    setSearchParams(next, { replace: true });
  }, [filters, setSearchParams]);

  // Fetch solved breakdown from user/profile
  useEffect(() => {
    let active = true;
    const fetchSolvedStats = async () => {
      try {
        const res = await axiosClient.get("user/profile");
        const solvedList = res.data?.problemsSolved || [];
        if (!active) return;
        let easy = 0;
        let medium = 0;
        let hard = 0;
        solvedList.forEach((p) => {
          const d = (p.difficulty || "").toLowerCase();
          if (d === "easy") easy += 1;
          else if (d === "medium") medium += 1;
          else if (d === "hard") hard += 1;
        });
        setSolvedBreakdown({
          easy,
          medium,
          hard,
          total: solvedList.length,
        });
      } catch {
        // Fallback to auth user's problemSolved length
      }
    };
    fetchSolvedStats();
    return () => {
      active = false;
    };
  }, []);

  // Fetch problems
  useEffect(() => {
    let active = true;
    const fetchProblems = async () => {
      setLoadingProblems(true);
      try {
        if (filters.status === "All") {
          const response = await axiosClient.get("problem/", {
            params: {
              difficulty:
                filters.difficulty === "All" ? undefined : filters.difficulty,
              topic: filters.topic === "All" ? undefined : filters.topic,
              page: filters.page,
              search: filters.search || undefined,
            },
          });
          if (!active) return;
          setProblems(response.data.problems || []);
          setTotalPages(response.data.totalPages || 0);
          setTotalProblems(response.data.totalProblems || 0);
          setLimit(response.data.limit || 10);
        } else {
          const response = await axiosClient.get("problem/solvedByUser", {
            params: {
              difficulty:
                filters.difficulty === "All" ? undefined : filters.difficulty,
              topic: filters.topic === "All" ? undefined : filters.topic,
              page: filters.page,
              status: filters.status,
              search: filters.search || undefined,
            },
          });
          if (!active) return;
          setProblems(response.data.problems || []);
          setTotalPages(response.data.totalPages || 0);
          setTotalProblems(response.data.totalProblems || 0);
          setLimit(response.data.limit || 10);
        }
      } finally {
        if (active) setLoadingProblems(false);
      }
    };
    fetchProblems();
    return () => {
      active = false;
    };
  }, [filters]);

  const sortedProblems = useMemo(() => {
    if (sortBy === "default") return problems;
    const copy = [...problems];
    if (sortBy === "difficulty") {
      const rank = { easy: 1, medium: 2, hard: 3 };
      copy.sort(
        (a, b) =>
          (rank[(a.difficulty || "").toLowerCase()] || 99) -
          (rank[(b.difficulty || "").toLowerCase()] || 99)
      );
    } else if (sortBy === "title") {
      copy.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    }
    return copy;
  }, [problems, sortBy]);

  const hasActiveFilters =
    filters.difficulty !== "All" ||
    filters.topic !== "All" ||
    filters.status !== "All" ||
    Boolean(filters.search);

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilters({
      difficulty: "All",
      topic: "All",
      page: 1,
      status: "All",
      search: "",
    });
  };

  const handlePickRandom = () => {
    if (problems.length === 0) return;
    const randomProblem =
      problems[Math.floor(Math.random() * problems.length)];
    if (randomProblem?._id) {
      navigate(`/problem/${randomProblem._id}`);
    }
  };

  // Build pagination page numbers
  const pageNumbers = useMemo(() => {
    if (totalPages <= 1) return [];
    const pages = [];
    const cur = filters.page;
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= cur - 1 && i <= cur + 1)) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }
    return pages;
  }, [totalPages, filters.page]);

  const startIdx = totalProblems === 0 ? 0 : (filters.page - 1) * limit + 1;
  const endIdx = Math.min(filters.page * limit, totalProblems);

  const denom = Math.max(totalProblems, solvedBreakdown.total, 1);
  const easyPct = (solvedBreakdown.easy / denom) * 100;
  const medPct = (solvedBreakdown.medium / denom) * 100;
  const hardPct = (solvedBreakdown.hard / denom) * 100;

  return (
    <div className="w-full flex-1 bg-[#0B0C0E] text-[#E8E6E1]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex items-start gap-8">
          {/* Desktop Left Filter Rail (240px) */}
          <aside className="hidden lg:block w-[240px] shrink-0 pt-1">
            <FilterRailContent
              filters={filters}
              setFilters={setFilters}
              onClear={handleClearFilters}
              hasActiveFilters={hasActiveFilters}
            />
          </aside>

          {/* Main Content Column */}
          <section className="flex-1 min-w-0 space-y-5">
            {/* Title + Total Count */}
            <div className="flex items-baseline justify-between gap-4">
              <h1 className="text-[28px] sm:text-[32px] leading-[38px] font-semibold tracking-[-0.02em] text-[#E8E6E1]">
                Problems
              </h1>
              <span className="font-mono text-[12px] text-[#7A7D84]">
                {totalProblems} {totalProblems === 1 ? "problem" : "problems"}
              </span>
            </div>

            {/* Single 4px Stacked Progress Strip */}
            <div className="space-y-2">
              <div className="w-full h-[4px] bg-[#1E2126] rounded-[2px] overflow-hidden flex">
                {easyPct > 0 && (
                  <div
                    className="h-full bg-[#5BB98C]"
                    style={{ width: `${easyPct}%` }}
                  />
                )}
                {medPct > 0 && (
                  <div
                    className="h-full bg-[#E3B04B]"
                    style={{ width: `${medPct}%` }}
                  />
                )}
                {hardPct > 0 && (
                  <div
                    className="h-full bg-[#E5705F]"
                    style={{ width: `${hardPct}%` }}
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px] text-[#7A7D84]">
                <span>
                  <span className="text-[#E8E6E1]">{solvedBreakdown.total}</span>{" "}
                  solved
                  {filters.status === "All" && totalProblems > 0
                    ? ` / ${totalProblems}`
                    : ""}
                </span>
                <div className="flex items-center gap-4">
                  <span>
                    Easy{" "}
                    <span className="text-[#5BB98C]">
                      {solvedBreakdown.easy}
                    </span>
                  </span>
                  <span>
                    Medium{" "}
                    <span className="text-[#E3B04B]">
                      {solvedBreakdown.medium}
                    </span>
                  </span>
                  <span>
                    Hard{" "}
                    <span className="text-[#E5705F]">
                      {solvedBreakdown.hard}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Search & Controls */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 pt-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="w-4 h-4 text-[#7A7D84] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search problems"
                  aria-label="Search problems"
                  className="w-full h-[36px] bg-[#111215] border border-[#31353C] rounded-[6px] pl-9 pr-9 text-[13px] text-[#E8E6E1] placeholder:text-[#7A7D84] focus:outline-none focus:border-[#C6F135]"
                />
                <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#7A7D84] bg-[#1E2126] px-1.5 py-0.5 rounded-[4px] leading-none">
                  /
                </kbd>
              </div>

              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden h-[36px] px-3 rounded-[6px] bg-[#17191D] hover:bg-[#1E2126] border border-[#31353C] text-[13px] font-medium text-[#E8E6E1] inline-flex items-center gap-2 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#A3A5AB]" strokeWidth={1.5} />
                <span>Filters</span>
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort problems"
                className="h-[36px] bg-[#17191D] hover:bg-[#1E2126] border border-[#31353C] rounded-[6px] px-3 text-[13px] font-medium text-[#E8E6E1] focus:outline-none focus:border-[#C6F135] cursor-pointer"
              >
                <option value="default" className="bg-[#111215]">
                  Sort: Default
                </option>
                <option value="difficulty" className="bg-[#111215]">
                  Sort: Difficulty
                </option>
                <option value="title" className="bg-[#111215]">
                  Sort: Title
                </option>
              </select>

              <button
                type="button"
                onClick={handlePickRandom}
                disabled={problems.length === 0}
                className="h-[36px] px-3.5 rounded-[6px] bg-[#17191D] hover:bg-[#1E2126] disabled:opacity-40 border border-[#31353C] text-[13px] font-medium text-[#E8E6E1] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#A3A5AB]" strokeWidth={1.5} />
                <span>Pick a random one</span>
              </button>
            </div>

            {/* Table */}
            <div className="border-t border-b border-[#24272D]">
              <Problems
                problems={sortedProblems}
                loadingProblems={loadingProblems}
                page={filters.page}
                limit={limit}
                onClearFilters={handleClearFilters}
                hasActiveFilters={hasActiveFilters}
              />
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <span className="font-mono text-[12px] text-[#7A7D84]">
                {totalProblems > 0
                  ? `Showing ${startIdx}-${endIdx} of ${totalProblems}`
                  : "Showing 0 problems"}
              </span>

              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={filters.page <= 1}
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        page: Math.max(1, prev.page - 1),
                      }))
                    }
                    aria-label="Previous page"
                    className="w-[28px] h-[28px] rounded-[6px] flex items-center justify-center text-[#7A7D84] hover:text-[#E8E6E1] hover:bg-[#17191D] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                  </button>

                  {pageNumbers.map((item, idx) =>
                    item === "..." ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-1.5 font-mono text-[12px] text-[#7A7D84]"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({ ...prev, page: item }))
                        }
                        className={`min-w-[28px] h-[28px] px-2 rounded-[6px] font-mono text-[12px] cursor-pointer ${
                          filters.page === item
                            ? "bg-[#1E2126] text-[#E8E6E1] border border-[#31353C]"
                            : "text-[#7A7D84] hover:text-[#E8E6E1] hover:bg-[#17191D]"
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={filters.page >= totalPages}
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        page: Math.min(totalPages, prev.page + 1),
                      }))
                    }
                    aria-label="Next page"
                    className="w-[28px] h-[28px] rounded-[6px] flex items-center justify-center text-[#7A7D84] hover:text-[#E8E6E1] hover:bg-[#17191D] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Mobile Filter Sheet (< 1024px) */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative w-[280px] max-w-[85vw] h-full bg-[#111215] border-r border-[#24272D] p-5 overflow-y-auto custom-scrollbar z-10">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#24272D]">
              <span className="text-[14px] font-semibold text-[#E8E6E1]">
                Filters
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="w-[28px] h-[28px] rounded-[6px] flex items-center justify-center text-[#7A7D84] hover:text-[#E8E6E1] hover:bg-[#1E2126] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <FilterRailContent
              filters={filters}
              setFilters={setFilters}
              onClear={handleClearFilters}
              hasActiveFilters={hasActiveFilters}
              onCloseSheet={() => setMobileFilterOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
