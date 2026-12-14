import { useState } from "react";

function VisibleCases({
  problem,
  runResult,
  loadingRun,
  activeTab,
  setActiveTab,
}) {
  const [selectedCase, setSelectedCase] = useState(0);

  const getStatusInfo = (res) => {
    if (res.exception) {
      return {
        type: "error",
        label: "Runtime Error",
        textColor: "text-[#E5705F]",
        borderLeft: "border-l-[#E5705F]",
        dotColor: "bg-[#E5705F]",
      };
    }
    if (res.stderr) {
      if (
        res.stderr.toLowerCase().includes("wrong answer") ||
        res.stderr.toLowerCase().includes("expected")
      ) {
        return {
          type: "wrong",
          label: "Wrong Answer",
          textColor: "text-[#E5705F]",
          borderLeft: "border-l-[#E5705F]",
          dotColor: "bg-[#E5705F]",
        };
      }
      return {
        type: "error",
        label: "Error",
        textColor: "text-[#E3B04B]",
        borderLeft: "border-l-[#E3B04B]",
        dotColor: "bg-[#E3B04B]",
      };
    }
    return {
      type: "success",
      label: "Accepted",
      textColor: "text-[#5BB98C]",
      borderLeft: "border-l-[#5BB98C]",
      dotColor: "bg-[#5BB98C]",
    };
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedCase(0);
  };

  const passedCount = Array.isArray(runResult)
    ? runResult.filter((r) => !r.exception && !r.stderr).length
    : 0;

  return (
    <div className="h-full flex flex-col bg-[#111215] overflow-hidden">
      {/* Top Tabs */}
      <div className="h-[36px] shrink-0 flex items-center gap-6 px-4 border-b border-[#24272D]">
        <button
          type="button"
          onClick={() => handleTabChange("testcases")}
          className={`h-full inline-flex items-center text-[12.5px] font-medium relative whitespace-nowrap cursor-pointer ${
            activeTab === "testcases"
              ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
              : "text-[#7A7D84] hover:text-[#A3A5AB]"
          }`}
        >
          Testcase
        </button>

        {(loadingRun || (runResult && runResult.length > 0)) && (
          <button
            type="button"
            onClick={() => handleTabChange("testresults")}
            className={`h-full inline-flex items-center gap-2 text-[12.5px] font-medium relative whitespace-nowrap cursor-pointer ${
              activeTab === "testresults"
                ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
                : "text-[#7A7D84] hover:text-[#A3A5AB]"
            }`}
          >
            <span>Test Result</span>
            {loadingRun ? (
              <span className="w-1.5 h-1.5 rounded-full bg-[#E3B04B]" />
            ) : runResult && runResult.length > 0 ? (
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  runResult.some((r) => r.stderr || r.exception)
                    ? "bg-[#E5705F]"
                    : "bg-[#5BB98C]"
                }`}
              />
            ) : null}
          </button>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-4 custom-scrollbar">
        {activeTab === "testcases" && (
          <>
            {problem?.visibleTestCases && problem.visibleTestCases.length > 0 ? (
              <div className="space-y-3">
                {/* Case Switcher */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {problem.visibleTestCases.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedCase(idx)}
                      className={`h-[26px] px-2.5 rounded-[6px] font-mono text-[12px] whitespace-nowrap cursor-pointer ${
                        selectedCase === idx
                          ? "bg-[#1E2126] text-[#E8E6E1] border border-[#31353C]"
                          : "bg-transparent text-[#7A7D84] border border-transparent hover:text-[#A3A5AB] hover:bg-[#17191D]"
                      }`}
                    >
                      Case {idx + 1}
                    </button>
                  ))}
                </div>

                {/* Input / Expected Output */}
                <div className="space-y-3">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mb-1.5">
                      Input
                    </div>
                    <pre className="bg-[#0B0C0E] border border-[#24272D] rounded-[6px] px-3 py-2 font-mono text-[12.5px] leading-[19px] text-[#E8E6E1] whitespace-pre-wrap break-all">
                      {problem.visibleTestCases[selectedCase]?.input}
                    </pre>
                  </div>
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mb-1.5">
                      Expected
                    </div>
                    <pre className="bg-[#0B0C0E] border border-[#24272D] rounded-[6px] px-3 py-2 font-mono text-[12.5px] leading-[19px] text-[#E8E6E1] whitespace-pre-wrap break-all">
                      {problem.visibleTestCases[selectedCase]?.output}
                    </pre>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-[13px] text-[#7A7D84]">
                No visible test cases provided.
              </p>
            )}
          </>
        )}

        {activeTab === "testresults" && (
          <>
            {loadingRun ? (
              <div className="flex-1 flex items-center gap-3 py-6 font-mono text-[12.5px] text-[#A3A5AB]">
                <span className="inline-block w-3.5 h-3.5 rounded-full border border-[#31353C] border-t-[#C6F135] animate-spin" />
                <span>Running test cases...</span>
              </div>
            ) : runResult && runResult.length > 0 ? (
              (() => {
                const currentResult = runResult[selectedCase];
                if (!currentResult) return null;
                const statusInfo = getStatusInfo(currentResult);

                return (
                  <div className="space-y-3">
                    {/* Inline Result Summary with 2px colored left bar */}
                    <div
                      className={`bg-[#0B0C0E] border border-[#24272D] border-l-2 ${statusInfo.borderLeft} rounded-[6px] px-3.5 py-2.5`}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <span
                          className={`text-[14px] font-semibold ${statusInfo.textColor}`}
                        >
                          {statusInfo.label}
                        </span>
                        <span className="font-mono text-[11.5px] text-[#7A7D84]">
                          {passedCount} / {runResult.length} passed
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 mt-1 font-mono text-[11.5px] text-[#7A7D84]">
                        <span>Runtime {currentResult.executionTime} ms</span>
                        <span>Memory {currentResult.memoryUsed} KB</span>
                      </div>
                    </div>

                    {/* Case Switcher */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {runResult.map((res, idx) => {
                        const info = getStatusInfo(res);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedCase(idx)}
                            className={`h-[26px] px-2.5 rounded-[6px] font-mono text-[12px] whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                              selectedCase === idx
                                ? "bg-[#1E2126] text-[#E8E6E1] border border-[#31353C]"
                                : "bg-transparent text-[#7A7D84] border border-transparent hover:text-[#A3A5AB] hover:bg-[#17191D]"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${info.dotColor}`}
                              aria-hidden="true"
                            />
                            Case {idx + 1}
                          </button>
                        );
                      })}
                    </div>

                    {/* Input / Output / Error Details */}
                    <div className="space-y-3">
                      <div>
                        <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mb-1">
                          Input
                        </div>
                        <pre className="bg-[#0B0C0E] border border-[#24272D] rounded-[6px] px-3 py-2 font-mono text-[12.5px] leading-[19px] text-[#E8E6E1] whitespace-pre-wrap break-all">
                          {currentResult.stdin}
                        </pre>
                      </div>

                      <div>
                        <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mb-1">
                          Output
                        </div>
                        <pre className="bg-[#0B0C0E] border border-[#24272D] rounded-[6px] px-3 py-2 font-mono text-[12.5px] leading-[19px] text-[#E8E6E1] whitespace-pre-wrap break-all">
                          {currentResult.stdout || (
                            <span className="text-[#7A7D84]">No output</span>
                          )}
                        </pre>
                      </div>

                      {currentResult.stderr && (
                        <div>
                          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mb-1">
                            Details
                          </div>
                          <pre
                            className={`bg-[#0B0C0E] border border-[#24272D] rounded-[6px] px-3 py-2 font-mono text-[12.5px] leading-[19px] whitespace-pre-wrap break-all ${
                              currentResult.stderr
                                .toLowerCase()
                                .includes("wrong answer") ||
                              currentResult.stderr
                                .toLowerCase()
                                .includes("expected")
                                ? "text-[#E3B04B]"
                                : "text-[#E5705F]"
                            }`}
                          >
                            {currentResult.stderr}
                          </pre>
                        </div>
                      )}

                      {currentResult.exception && (
                        <div>
                          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mb-1">
                            Exception
                          </div>
                          <pre className="bg-[#0B0C0E] border border-[#24272D] rounded-[6px] px-3 py-2 font-mono text-[12.5px] leading-[19px] text-[#E5705F] whitespace-pre-wrap break-all">
                            {currentResult.exception}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

export default VisibleCases;
