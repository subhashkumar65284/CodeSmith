import { useState, useEffect } from "react";
import axiosClient from "../utils/axiosClient";

function ProblemDesc({
  problem,
  submitResult,
  loadingSubmit,
  activeTab,
  setActiveTab,
}) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!problem?._id) return;

    let active = true;
    async function fetchSubmissions() {
      setLoading(true);
      setError(null);
      try {
        const response = await axiosClient.get(
          `user/problem/submissions/${problem._id}`
        );
        if (active) {
          setSubmissions(response.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Failed to load submissions.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchSubmissions();
    return () => {
      active = false;
    };
  }, [submitResult, loadingSubmit, problem?._id]);

  const diffKey = (problem?.difficulty || "").toLowerCase();
  const diffLabel =
    diffKey === "easy"
      ? "Easy"
      : diffKey === "medium"
        ? "Medium"
        : diffKey === "hard"
          ? "Hard"
          : problem?.difficulty;
  const diffTextClass =
    diffKey === "easy"
      ? "text-[#5BB98C]"
      : diffKey === "medium"
        ? "text-[#E3B04B]"
        : diffKey === "hard"
          ? "text-[#E5705F]"
          : "text-[#A3A5AB]";
  const diffDotClass =
    diffKey === "easy"
      ? "bg-[#5BB98C]"
      : diffKey === "medium"
        ? "bg-[#E3B04B]"
        : diffKey === "hard"
          ? "bg-[#E5705F]"
          : "bg-[#A3A5AB]";

  const topicsList = Array.isArray(problem?.topics)
    ? problem.topics
    : typeof problem?.topics === "string"
      ? problem.topics
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-[#111215] overflow-hidden">
      {/* Tab Bar */}
      <div className="h-[38px] shrink-0 flex items-center gap-6 px-4 border-b border-[#24272D] overflow-x-auto custom-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab("description")}
          className={`h-full inline-flex items-center text-[13px] font-medium relative whitespace-nowrap cursor-pointer ${
            activeTab === "description"
              ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
              : "text-[#7A7D84] hover:text-[#A3A5AB]"
          }`}
        >
          Description
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("submissions")}
          className={`h-full inline-flex items-center text-[13px] font-medium relative whitespace-nowrap cursor-pointer ${
            activeTab === "submissions"
              ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
              : "text-[#7A7D84] hover:text-[#A3A5AB]"
          }`}
        >
          Submissions
        </button>

        {(loadingSubmit || submitResult !== null) && (
          <button
            type="button"
            onClick={() => setActiveTab("result")}
            className={`h-full inline-flex items-center gap-2 text-[13px] font-medium relative whitespace-nowrap cursor-pointer ${
              activeTab === "result"
                ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
                : "text-[#7A7D84] hover:text-[#A3A5AB]"
            }`}
          >
            <span>Result</span>
            {loadingSubmit ? (
              <span className="w-1.5 h-1.5 rounded-full bg-[#E3B04B]" />
            ) : submitResult ? (
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  submitResult.status === "accepted"
                    ? "bg-[#5BB98C]"
                    : submitResult.status === "pending"
                      ? "bg-[#E3B04B]"
                      : "bg-[#E5705F]"
                }`}
              />
            ) : null}
          </button>
        )}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 custom-scrollbar">
        {activeTab === "description" && (
          <div className="max-w-[68ch]">
            <h1 className="text-[22px] leading-[28px] font-semibold tracking-[-0.01em] text-[#E8E6E1] mb-3 break-words">
              {problem?.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 mb-6">
              {problem?.difficulty && (
                <span
                  className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium mr-1 ${diffTextClass}`}
                >
                  <span
                    className={`w-2 h-2 rounded-[2px] ${diffDotClass}`}
                    aria-hidden="true"
                  />
                  {diffLabel}
                </span>
              )}

              {topicsList.map((topic, idx) => (
                <span
                  key={idx}
                  className="font-mono text-[11px] leading-[16px] text-[#A3A5AB] bg-[#1E2126] px-2 py-0.5 rounded-[4px]"
                >
                  {topic}
                </span>
              ))}
            </div>

            {problem?.description ? (
              <div
                className="problem-prose"
                dangerouslySetInnerHTML={{ __html: problem.description }}
              />
            ) : (
              <p className="text-[14px] text-[#7A7D84]">
                No description provided.
              </p>
            )}
          </div>
        )}

        {activeTab === "submissions" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[16px] font-semibold text-[#E8E6E1]">
                Submissions
              </h2>
              {!loading && !error && (
                <span className="font-mono text-[11px] text-[#7A7D84]">
                  {submissions.length} total
                </span>
              )}
            </div>

            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[40px] bg-[#17191D] rounded-[4px]"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="border-l-2 border-[#E5705F] bg-[#17191D] px-3.5 py-2.5 text-[13px] text-[#E5705F]">
                {typeof error === "string"
                  ? error
                  : "Could not load submissions. Try again."}
              </div>
            ) : submissions.length === 0 ? (
              <p className="text-[13.5px] text-[#7A7D84] py-4">
                No submissions yet for this problem.
              </p>
            ) : (
              <div className="overflow-x-auto border-t border-b border-[#24272D]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="h-[34px] border-b border-[#24272D] font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84]">
                      <th className="pr-3 font-medium">Verdict</th>
                      <th className="px-3 font-medium">Lang</th>
                      <th className="px-3 font-medium">Runtime</th>
                      <th className="px-3 font-medium">Memory</th>
                      <th className="px-3 font-medium">Cases</th>
                      <th className="pl-3 font-medium text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#24272D] text-[12.5px]">
                    {submissions.map((sub, idx) => {
                      const statusColor =
                        sub.status === "accepted"
                          ? "text-[#5BB98C]"
                          : sub.status === "pending"
                            ? "text-[#E3B04B]"
                            : "text-[#E5705F]";
                      return (
                        <tr
                          key={sub._id || idx}
                          className="h-[44px] hover:bg-[#17191D] transition-colors"
                        >
                          <td className="pr-3">
                            <span className={`font-medium capitalize ${statusColor}`}>
                              {sub.status}
                            </span>
                            {sub.errMessage && sub.status === "failed" && (
                              <p
                                className="font-mono text-[11px] text-[#E5705F] truncate max-w-[180px]"
                                title={sub.errMessage}
                              >
                                {sub.errMessage}
                              </p>
                            )}
                          </td>
                          <td className="px-3 font-mono text-[12px] text-[#A3A5AB] uppercase">
                            {sub.language}
                          </td>
                          <td className="px-3 font-mono text-[12px] text-[#A3A5AB]">
                            {sub.runtime} ms
                          </td>
                          <td className="px-3 font-mono text-[12px] text-[#A3A5AB]">
                            {sub.memory} KB
                          </td>
                          <td className="px-3 font-mono text-[12px] text-[#7A7D84]">
                            {sub.testcasesPassed}/{sub.totalTestcases}
                          </td>
                          <td className="pl-3 font-mono text-[11px] text-[#7A7D84] text-right whitespace-nowrap">
                            {new Date(sub.createdAt).toLocaleDateString()}{" "}
                            {new Date(sub.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "result" && (
          <div className="max-w-[68ch]">
            {loadingSubmit ? (
              <div className="py-12 flex items-center gap-3 font-mono text-[13px] text-[#A3A5AB]">
                <span className="inline-block w-3.5 h-3.5 rounded-full border border-[#31353C] border-t-[#C6F135] animate-spin" />
                <span>Judging submission...</span>
              </div>
            ) : submitResult ? (
              <div className="space-y-5">
                {/* Inline Result Panel with 2px colored left bar */}
                <div
                  className={`bg-[#0B0C0E] border border-[#24272D] border-l-2 rounded-[6px] p-4 ${
                    submitResult.status === "accepted"
                      ? "border-l-[#5BB98C]"
                      : submitResult.status === "pending"
                        ? "border-l-[#E3B04B]"
                        : "border-l-[#E5705F]"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-4 mb-2">
                    <h2
                      className={`text-[16px] font-semibold capitalize ${
                        submitResult.status === "accepted"
                          ? "text-[#5BB98C]"
                          : submitResult.status === "pending"
                            ? "text-[#E3B04B]"
                            : "text-[#E5705F]"
                      }`}
                    >
                      {submitResult.status === "accepted"
                        ? "Accepted"
                        : submitResult.status}
                    </h2>
                    {submitResult.totalTestcases !== undefined && (
                      <span className="font-mono text-[12px] text-[#7A7D84]">
                        {submitResult.testcasesPassed} /{" "}
                        {submitResult.totalTestcases} passed
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-5 font-mono text-[12px] text-[#A3A5AB]">
                    {submitResult.runtime !== undefined && (
                      <span>Runtime {submitResult.runtime} ms</span>
                    )}
                    {submitResult.memory !== undefined && (
                      <span>
                        Memory {submitResult.memory}{" "}
                        {submitResult.language === "cpp" ||
                        submitResult.language === "c" ||
                        submitResult.language === "java"
                          ? "MB"
                          : "KB"}
                      </span>
                    )}
                    {submitResult.language && (
                      <span className="uppercase text-[#7A7D84]">
                        {submitResult.language}
                      </span>
                    )}
                  </div>
                </div>

                {(submitResult.errMessage || submitResult.error) && (
                  <div className="space-y-1.5">
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
                      Details
                    </div>
                    <pre className="bg-[#0B0C0E] border border-[#24272D] border-l-2 border-l-[#E5705F] rounded-[6px] p-3.5 font-mono text-[12.5px] leading-[19px] text-[#E5705F] overflow-x-auto whitespace-pre-wrap break-all">
                      {submitResult.errMessage || submitResult.error}
                    </pre>
                  </div>
                )}

                {submitResult.code && (
                  <div className="space-y-1.5">
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
                      Submitted Code
                    </div>
                    <pre className="bg-[#0B0C0E] border border-[#24272D] rounded-[6px] p-3.5 font-mono text-[12.5px] leading-[19px] text-[#E8E6E1] overflow-x-auto">
                      <code>{submitResult.code}</code>
                    </pre>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProblemDesc;
