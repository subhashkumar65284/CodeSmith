import { useParams, Link } from "react-router";
import axiosClient from "../utils/axiosClient";
import { useEffect, useState, useRef, useCallback } from "react";
import ProblemDesc from "../components/ProblemDesc";
import VisibleCases from "../components/VisibleCases";
import EditorArea from "../components/Editor";
import Wordmark from "../components/Wordmark";
import { ChevronLeft, Play, Pause, RotateCcw } from "lucide-react";

function formatTimer(seconds) {
  const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return `${hrs}:${mins}:${secs}`;
}

function ProblemPage() {
  const { Pid } = useParams();
  const [loadingProblem, setLoadingProblem] = useState(true);
  const [problem, setProblem] = useState(null);
  const [runResult, setRunResult] = useState([]);
  const [submitResult, setSubmitResult] = useState(null);
  const [loadingRun, setLoadingRun] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [mobileTab, setMobileTab] = useState("problem"); // "problem" | "code" | "result"
  const [descTab, setDescTab] = useState("description"); // "description" | "submissions" | "result"
  const [consoleTab, setConsoleTab] = useState("testcases"); // "testcases" | "testresults"

  // Timer (optional toggle)
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Cursor position for 24px status bar
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });

  // Resizable panes
  const [leftPct, setLeftPct] = useState(() => {
    try {
      const saved = Number(localStorage.getItem("cs_solve_split_x"));
      return saved >= 28 && saved <= 70 ? saved : 46;
    } catch {
      return 46;
    }
  });
  const [editorPct, setEditorPct] = useState(() => {
    try {
      const saved = Number(localStorage.getItem("cs_solve_split_y"));
      return saved >= 30 && saved <= 80 ? saved : 62;
    } catch {
      return 62;
    }
  });
  const [isExpanded, setIsExpanded] = useState(false);

  const containerRef = useRef(null);
  const rightPaneRef = useRef(null);
  const editorActionsRef = useRef(null);

  const registerActions = useCallback((actions) => {
    editorActionsRef.current = actions;
  }, []);

  useEffect(() => {
    let active = true;

    const fetchProblem = async () => {
      setLoadingProblem(true);
      setRunResult([]);
      setSubmitResult(null);
      setDescTab("description");
      setConsoleTab("testcases");
      try {
        const response = await axiosClient.get(`problem/${Pid}`);
        const problemData = response.data || response;
        if (active) setProblem(problemData);
      } catch (error) {
        console.error("Error fetching problem:", error);
      } finally {
        if (active) setLoadingProblem(false);
      }
    };
    fetchProblem();
    return () => {
      active = false;
    };
  }, [Pid]);

  // Timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  // Global keyboard shortcuts for Run (Ctrl+Enter) & Submit (Ctrl+Shift+Enter)
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (e.shiftKey) {
          editorActionsRef.current?.submit?.();
        } else {
          editorActionsRef.current?.run?.();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleRunStart = useCallback(() => {
    setMobileTab("result");
    setConsoleTab("testresults");
  }, []);

  const handleSubmitStart = useCallback(() => {
    setMobileTab("problem");
    setDescTab("result");
  }, []);

  // Horizontal drag resize
  const startHorizontalResize = (e) => {
    e.preventDefault();
    const onMouseMove = (moveEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(70, Math.max(28, pct));
      setLeftPct(clamped);
      try {
        localStorage.setItem("cs_solve_split_x", String(Math.round(clamped)));
      } catch {
        // ignore
      }
    };
    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  // Vertical drag resize
  const startVerticalResize = (e) => {
    e.preventDefault();
    const onMouseMove = (moveEvent) => {
      if (!rightPaneRef.current) return;
      const rect = rightPaneRef.current.getBoundingClientRect();
      const pct = ((moveEvent.clientY - rect.top) / rect.height) * 100;
      const clamped = Math.min(80, Math.max(30, pct));
      setEditorPct(clamped);
      try {
        localStorage.setItem("cs_solve_split_y", String(Math.round(clamped)));
      } catch {
        // ignore
      }
    };
    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  if (loadingProblem) {
    return (
      <div className="flex w-full h-dvh items-center justify-center bg-[#0B0C0E]">
        <div className="flex items-center gap-3 font-mono text-[13px] text-[#7A7D84]">
          <span className="inline-block w-3 h-3 rounded-full border border-[#31353C] border-t-[#C6F135] animate-spin" />
          <span>Loading problem</span>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="flex flex-col gap-3 w-full h-dvh items-center justify-center bg-[#0B0C0E] text-[#E8E6E1]">
        <h2 className="text-[18px] font-semibold">Problem not found</h2>
        <Link
          to="/"
          className="text-[13px] text-[#A3A5AB] hover:text-[#E8E6E1] underline underline-offset-4"
        >
          Back to problems
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-dvh w-full bg-[#0B0C0E] text-[#E8E6E1] overflow-hidden">
      {/* 44px Top Bar */}
      <header className="h-[44px] shrink-0 bg-[#0B0C0E] border-b border-[#24272D] px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Wordmark to="/" compact />
          <span className="text-[#31353C] hidden sm:inline">/</span>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-[12.5px] text-[#7A7D84] hover:text-[#E8E6E1] whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Problems</span>
          </Link>
          <span className="text-[#31353C] hidden md:inline">/</span>
          <span className="hidden md:inline text-[13px] font-medium text-[#E8E6E1] truncate">
            {problem.title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Optional Mono Timer (desktop/tablet) */}
          <div className="hidden sm:flex items-center gap-1.5 mr-2 px-2 h-[28px] rounded-[6px] bg-[#111215] border border-[#24272D]">
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              title={timerRunning ? "Pause timer" : "Start timer"}
              className="text-[#7A7D84] hover:text-[#E8E6E1] cursor-pointer"
            >
              {timerRunning ? (
                <Pause className="w-3 h-3" strokeWidth={1.5} />
              ) : (
                <Play className="w-3 h-3" strokeWidth={1.5} />
              )}
            </button>
            <span className="font-mono text-[12px] text-[#A3A5AB] tabular-nums">
              {formatTimer(timerSeconds)}
            </span>
            {timerSeconds > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSeconds(0);
                }}
                title="Reset timer"
                className="text-[#7A7D84] hover:text-[#E8E6E1] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => editorActionsRef.current?.run?.()}
            disabled={loadingRun}
            title="Run sample tests (Ctrl+Enter)"
            className="hidden lg:inline-flex items-center justify-center gap-1.5 min-w-[68px] h-[28px] px-3 rounded-[6px] bg-[#17191D] hover:bg-[#1E2126] disabled:opacity-50 border border-[#31353C] text-[12.5px] font-medium text-[#E8E6E1] cursor-pointer disabled:cursor-not-allowed"
          >
            {loadingRun ? (
              <span className="inline-block w-3 h-3 rounded-full border border-[#31353C] border-t-[#E8E6E1] animate-spin" />
            ) : (
              <span>Run</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => editorActionsRef.current?.submit?.()}
            disabled={loadingSubmit}
            title="Submit solution (Ctrl+Shift+Enter)"
            className="hidden lg:inline-flex items-center justify-center gap-1.5 min-w-[78px] h-[28px] px-3.5 rounded-[6px] bg-[#C6F135] hover:bg-[#D6FF52] disabled:opacity-50 text-[12.5px] font-medium text-[#0B0C0E] cursor-pointer disabled:cursor-not-allowed"
          >
            {loadingSubmit ? (
              <span className="inline-block w-3 h-3 rounded-full border border-[#0B0C0E]/30 border-t-[#0B0C0E] animate-spin" />
            ) : (
              <span>Submit</span>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Tab Navigation (< lg) */}
      <div className="flex lg:hidden items-center gap-6 h-[38px] bg-[#111215] border-b border-[#24272D] px-4 shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab("problem")}
          className={`h-full inline-flex items-center gap-1.5 text-[13px] font-medium relative cursor-pointer ${
            mobileTab === "problem"
              ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
              : "text-[#7A7D84] hover:text-[#A3A5AB]"
          }`}
        >
          <span>Problem</span>
          {submitResult && (
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                submitResult.status === "accepted"
                  ? "bg-[#5BB98C]"
                  : submitResult.status === "pending"
                    ? "bg-[#E3B04B]"
                    : "bg-[#E5705F]"
              }`}
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setMobileTab("code")}
          className={`h-full inline-flex items-center text-[13px] font-medium relative cursor-pointer ${
            mobileTab === "code"
              ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
              : "text-[#7A7D84] hover:text-[#A3A5AB]"
          }`}
        >
          Code
        </button>

        <button
          type="button"
          onClick={() => setMobileTab("result")}
          className={`h-full inline-flex items-center gap-1.5 text-[13px] font-medium relative cursor-pointer ${
            mobileTab === "result"
              ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
              : "text-[#7A7D84] hover:text-[#A3A5AB]"
          }`}
        >
          <span>Result</span>
          {runResult && runResult.length > 0 && (
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                runResult.some((r) => r.stderr || r.exception)
                  ? "bg-[#E5705F]"
                  : "bg-[#5BB98C]"
              }`}
            />
          )}
        </button>
      </div>

      {/* Main Split Workspace */}
      <div
        ref={containerRef}
        className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden"
      >
        {/* Left Pane - Problem Description / Submissions / Submit Result */}
        {!isExpanded && (
          <div
            style={{ "--left-pane-w": `${leftPct}%` }}
            className={`w-full lg:w-[var(--left-pane-w)] flex-col min-h-0 overflow-hidden ${
              mobileTab === "problem" ? "flex flex-1" : "hidden lg:flex lg:shrink-0"
            }`}
          >
            <ProblemDesc
              submitResult={submitResult}
              problem={problem}
              loadingSubmit={loadingSubmit}
              activeTab={descTab}
              setActiveTab={setDescTab}
            />
          </div>
        )}

        {/* Quiet Horizontal Gutter (desktop) */}
        {!isExpanded && (
          <div
            role="separator"
            aria-orientation="vertical"
            onMouseDown={startHorizontalResize}
            className="hidden lg:flex w-[4px] bg-[#0B0C0E] cursor-col-resize items-stretch justify-center group shrink-0"
          >
            <div className="w-[1px] bg-[#24272D] group-hover:bg-[#C6F135] transition-colors" />
          </div>
        )}

        {/* Right Pane - Editor & Console */}
        <div
          ref={rightPaneRef}
          className={`flex-1 flex-col min-w-0 min-h-0 overflow-hidden ${
            mobileTab === "code" || mobileTab === "result"
              ? "flex"
              : "hidden lg:flex"
          }`}
        >
          {/* Editor Pane */}
          <div
            style={{
              "--editor-pane-h": isExpanded ? "100%" : `${editorPct}%`,
            }}
            className={`w-full flex-col min-h-0 overflow-hidden lg:h-[var(--editor-pane-h)] ${
              mobileTab === "code"
                ? "flex flex-1"
                : "hidden lg:flex lg:shrink-0"
            }`}
          >
            <EditorArea
              key={problem._id}
              setSubmitResult={setSubmitResult}
              setRunResult={setRunResult}
              problem={problem}
              loadingRun={loadingRun}
              loadingSubmit={loadingSubmit}
              setLoadingRun={setLoadingRun}
              setLoadingSubmit={setLoadingSubmit}
              onRunStart={handleRunStart}
              onSubmitStart={handleSubmitStart}
              onRegisterActions={registerActions}
              onCursorChange={setCursorPos}
              isExpanded={isExpanded}
              onToggleExpand={() => setIsExpanded((v) => !v)}
            />
          </div>

          {/* Quiet Vertical Gutter (desktop) */}
          {!isExpanded && (
            <div
              role="separator"
              aria-orientation="horizontal"
              onMouseDown={startVerticalResize}
              className="hidden lg:flex h-[4px] bg-[#0B0C0E] cursor-row-resize flex-col justify-center group shrink-0"
            >
              <div className="h-[1px] bg-[#24272D] group-hover:bg-[#C6F135] transition-colors" />
            </div>
          )}

          {/* Console Pane (Testcase / Test Result) */}
          {!isExpanded && (
            <div
              className={`w-full flex-col min-h-0 overflow-hidden ${
                mobileTab === "result"
                  ? "flex flex-1"
                  : "hidden lg:flex lg:flex-1"
              }`}
            >
              <VisibleCases
                runResult={runResult}
                problem={problem}
                loadingRun={loadingRun}
                activeTab={consoleTab}
                setActiveTab={setConsoleTab}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Fixed Run/Submit Bar (< lg) */}
      <div className="flex lg:hidden items-center justify-between gap-2 h-[48px] px-4 bg-[#0B0C0E] border-t border-[#24272D] shrink-0">
        <button
          type="button"
          onClick={() => editorActionsRef.current?.run?.()}
          disabled={loadingRun}
          className="flex-1 h-[32px] rounded-[6px] bg-[#17191D] hover:bg-[#1E2126] disabled:opacity-50 border border-[#31353C] text-[13px] font-medium text-[#E8E6E1] flex items-center justify-center cursor-pointer"
        >
          {loadingRun ? (
            <span className="inline-block w-3 h-3 rounded-full border border-[#31353C] border-t-[#E8E6E1] animate-spin" />
          ) : (
            "Run"
          )}
        </button>
        <button
          type="button"
          onClick={() => editorActionsRef.current?.submit?.()}
          disabled={loadingSubmit}
          className="flex-1 h-[32px] rounded-[6px] bg-[#C6F135] hover:bg-[#D6FF52] disabled:opacity-50 text-[13px] font-medium text-[#0B0C0E] flex items-center justify-center cursor-pointer"
        >
          {loadingSubmit ? (
            <span className="inline-block w-3 h-3 rounded-full border border-[#0B0C0E]/30 border-t-[#0B0C0E] animate-spin" />
          ) : (
            "Submit"
          )}
        </button>
      </div>

      {/* 24px Status Bar (desktop) */}
      <footer className="hidden lg:flex h-[24px] shrink-0 bg-[#111215] border-t border-[#24272D] px-3 items-center justify-between font-mono text-[11px] text-[#7A7D84]">
        <div className="flex items-center gap-4">
          <span>
            Ln {cursorPos.line}, Col {cursorPos.col}
          </span>
          <span>Spaces: 4</span>
          <span>UTF-8</span>
        </div>
        <div className="flex items-center gap-4">
          <span>
            <kbd className="text-[#A3A5AB]">Ctrl+Enter</kbd> Run
          </span>
          <span>
            <kbd className="text-[#A3A5AB]">Ctrl+Shift+Enter</kbd> Submit
          </span>
        </div>
      </footer>
    </div>
  );
}

export default ProblemPage;
