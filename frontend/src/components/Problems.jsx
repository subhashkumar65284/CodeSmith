import { useNavigate } from "react-router";
import { Check } from "lucide-react";
import { useSelector } from "react-redux";

function Problems({
  problems,
  loadingProblems,
  page = 1,
  limit = 10,
  onClearFilters,
  hasActiveFilters = false,
}) {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const getDifficultyMeta = (difficulty) => {
    const val = (difficulty || "").toLowerCase();
    if (val === "easy") return { label: "Easy", color: "text-[#5BB98C]" };
    if (val === "medium") return { label: "Medium", color: "text-[#E3B04B]" };
    if (val === "hard") return { label: "Hard", color: "text-[#E5705F]" };
    return { label: difficulty || "—", color: "text-[#A3A5AB]" };
  };

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="h-[36px] border-b border-[#24272D] font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84]">
            <th className="w-[36px] pl-3 pr-1 font-medium" aria-label="Status" />
            <th className="w-[48px] px-2 font-medium">#</th>
            <th className="px-3 font-medium">Title</th>
            <th className="w-[96px] px-3 font-medium">Difficulty</th>
            <th className="w-[220px] pl-3 pr-3 font-medium hidden sm:table-cell">
              Topics
            </th>
          </tr>
        </thead>

        {loadingProblems ? (
          <tbody className="divide-y divide-[#24272D]">
            {Array.from({ length: 8 }).map((_, idx) => (
              <tr key={idx} className="h-[44px]">
                <td className="pl-3 pr-1">
                  <div className="w-3.5 h-3.5 rounded-[4px] bg-[#17191D]" />
                </td>
                <td className="px-2">
                  <div className="w-5 h-3 rounded-[4px] bg-[#17191D]" />
                </td>
                <td className="px-3">
                  <div
                    className="h-3.5 rounded-[4px] bg-[#17191D]"
                    style={{ width: `${42 + ((idx * 13) % 35)}%` }}
                  />
                </td>
                <td className="px-3">
                  <div className="w-12 h-3 rounded-[4px] bg-[#17191D]" />
                </td>
                <td className="pl-3 pr-3 hidden sm:table-cell">
                  <div className="flex gap-1.5">
                    <div className="w-14 h-4 rounded-[4px] bg-[#17191D]" />
                    <div className="w-12 h-4 rounded-[4px] bg-[#17191D]" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        ) : problems.length > 0 ? (
          <tbody className="divide-y divide-[#24272D]">
            {problems.map((problem, index) => {
              const isSolved = user?.problemSolved?.includes(problem._id);
              const diff = getDifficultyMeta(problem.difficulty);
              const topicsList = Array.isArray(problem.topics)
                ? problem.topics
                : typeof problem.topics === "string"
                  ? problem.topics
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean)
                  : [];
              const visibleTopics = topicsList.slice(0, 2);
              const extraTopics = topicsList.length - visibleTopics.length;
              const rowNumber = (page - 1) * limit + index + 1;

              return (
                <tr
                  key={problem._id}
                  tabIndex={0}
                  onClick={() => navigate(`/problem/${problem._id}`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(`/problem/${problem._id}`);
                    }
                  }}
                  className="group h-[44px] hover:bg-[#17191D] focus-visible:bg-[#17191D] focus-visible:outline-none cursor-pointer transition-colors"
                >
                  <td className="pl-3 pr-1 border-l-2 border-l-transparent group-hover:border-l-[#C6F135] group-focus-visible:border-l-[#C6F135]">
                    <div className="flex items-center justify-center w-4 h-4">
                      {isSolved ? (
                        <Check
                          className="w-4 h-4 text-[#5BB98C]"
                          strokeWidth={1.75}
                          aria-label="Solved"
                        />
                      ) : null}
                    </div>
                  </td>
                  <td className="px-2 font-mono text-[12px] text-[#7A7D84]">
                    {rowNumber}
                  </td>
                  <td className="px-3 text-[13.5px] font-medium text-[#E8E6E1] group-hover:text-white">
                    <span className="line-clamp-1">{problem.title}</span>
                  </td>
                  <td className={`px-3 text-[13px] font-medium ${diff.color}`}>
                    {diff.label}
                  </td>
                  <td className="pl-3 pr-3 hidden sm:table-cell">
                    <div className="flex items-center gap-1.5 flex-nowrap overflow-hidden">
                      {visibleTopics.map((topic, idx) => (
                        <span
                          key={idx}
                          className="font-mono text-[11px] leading-[16px] text-[#A3A5AB] bg-[#1E2126] px-2 py-0.5 rounded-[4px] whitespace-nowrap"
                        >
                          {topic}
                        </span>
                      ))}
                      {extraTopics > 0 && (
                        <span className="font-mono text-[11px] leading-[16px] text-[#7A7D84] bg-[#1E2126] px-1.5 py-0.5 rounded-[4px] whitespace-nowrap">
                          +{extraTopics}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        ) : (
          <tbody>
            <tr>
              <td colSpan="5" className="py-10 px-3 text-left">
                <div className="flex items-center gap-3 text-[13.5px] text-[#7A7D84]">
                  <span>No problems match.</span>
                  {hasActiveFilters && onClearFilters && (
                    <button
                      type="button"
                      onClick={onClearFilters}
                      className="text-[#E8E6E1] underline underline-offset-4 hover:text-[#C6F135] cursor-pointer"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              </td>
            </tr>
          </tbody>
        )}
      </table>
    </div>
  );
}

export default Problems;
