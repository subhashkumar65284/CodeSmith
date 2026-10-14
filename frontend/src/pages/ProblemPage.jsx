import { useParams } from "react-router";
import axiosClient from '../utils/axiosClient';
import { useEffect, useState } from "react";
import ProblemDesc from '../components/ProblemDesc';
import VisibleCases from '../components/VisibleCases';
import EditorArea from "../components/Editor";
import { FileText, Code2, TerminalSquare } from "lucide-react";

function ProblemPage() {
    const [loadingProblem, setLoadingProblem] = useState(true);
    const [problem, setProblem] = useState(null);
    const [runResult, setRunResult] = useState([]);
    const [submitResult, setSubmitResult] = useState(null);
    const [loadingRun, setLoadingRun] = useState(false);
    const [loadingSubmit, setLoadingSubmit] = useState(false);
    const [mobileTab, setMobileTab] = useState("description"); // "description" | "code" | "testcases"
    
    const { Pid } = useParams();

    useEffect(() => {
        const fetchProblem = async () => {
            try {
                // Assuming axiosClient returns data in response.data, but handling both just in case
                const response = await axiosClient.get(`problem/${Pid}`);
                const problemData = response.data || response;
                setProblem(problemData);
                
            } catch (error) {
                console.error("Error fetching problem:", error);
            } finally {
                setLoadingProblem(false);
            }
        };
        fetchProblem();
    }, [Pid]);

    // Automatically switch to testcases tab on mobile when running code
    useEffect(() => {
        if (loadingRun) {
            setMobileTab("testcases");
        }
    }, [loadingRun]);

    // Automatically switch to description/result tab on mobile when submitting code
    useEffect(() => {
        if (loadingSubmit) {
            setMobileTab("description");
        }
    }, [loadingSubmit]);

    if (loadingProblem) {
        return (
            <div className="flex w-full h-[calc(100dvh-4rem)] items-center justify-center bg-[#0F172A]">
                <span className="loading loading-infinity loading-xl text-indigo-500"></span>
            </div>
        );
    }

    if (!problem) {
        return (
            <div className="flex w-full h-[calc(100dvh-4rem)] items-center justify-center bg-[#0F172A] text-white">
                <h2 className="text-xl sm:text-2xl font-semibold">Problem not found</h2>
            </div>
        );
    }

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100dvh-4rem)] w-full bg-[#0F172A] text-slate-300 font-sans overflow-hidden">

            {/* Mobile Tab Navigation (< lg) */}
            <div className="flex lg:hidden items-center justify-around bg-[#0B1121] border-b border-slate-700/60 px-2 py-1.5 shrink-0 z-30 select-none">
                <button
                    onClick={() => setMobileTab("description")}
                    className={`flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                        mobileTab === "description"
                            ? "bg-slate-800 text-emerald-400 shadow-sm border border-slate-700"
                            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                    }`}
                >
                    <FileText className="w-4 h-4" />
                    <span>Problem</span>
                    {loadingSubmit ? (
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    ) : submitResult ? (
                        <span
                            className={`w-2 h-2 rounded-full ${
                                submitResult.status === "accepted"
                                    ? "bg-emerald-400"
                                    : submitResult.status === "pending"
                                    ? "bg-amber-400"
                                    : "bg-rose-500"
                            }`}
                        />
                    ) : null}
                </button>

                <button
                    onClick={() => setMobileTab("code")}
                    className={`flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                        mobileTab === "code"
                            ? "bg-slate-800 text-emerald-400 shadow-sm border border-slate-700"
                            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                    }`}
                >
                    <Code2 className="w-4 h-4" />
                    <span>Code</span>
                </button>

                <button
                    onClick={() => setMobileTab("testcases")}
                    className={`flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                        mobileTab === "testcases"
                            ? "bg-slate-800 text-emerald-400 shadow-sm border border-slate-700"
                            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                    }`}
                >
                    <TerminalSquare className="w-4 h-4" />
                    <span>Test Cases</span>
                    {loadingRun ? (
                        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                    ) : runResult && runResult.length > 0 ? (
                        <span
                            className={`w-2 h-2 rounded-full ${
                                runResult.some((r) => r.stderr || r.exception)
                                    ? "bg-rose-500"
                                    : "bg-emerald-400"
                            }`}
                        />
                    ) : null}
                </button>
            </div>

            {/* Left Panel - Problem Details & Testcases */}
            <div
                className={`w-full lg:w-1/2 flex-col border-r border-slate-700/50 bg-[#141C2F] shadow-2xl z-10 ${
                    mobileTab === "description" || mobileTab === "testcases"
                        ? "flex flex-1 h-full min-h-0 overflow-hidden"
                        : "hidden lg:flex lg:h-full lg:min-h-0"
                }`}
            >
                {/* Problem Details */}
                <div
                    className={`w-full flex-col ${
                        mobileTab === "description"
                            ? "flex flex-1 h-full min-h-0 overflow-hidden"
                            : "hidden lg:flex lg:flex-1 lg:min-h-0 lg:overflow-hidden"
                    }`}
                >
                    <ProblemDesc
                        submitResult={submitResult}
                        problem={problem}
                        loadingSubmit={loadingSubmit}
                    />
                </div>

                {/* Visible Test Cases */}
                <div
                    className={`w-full flex-col ${
                        mobileTab === "testcases"
                            ? "flex flex-1 h-full min-h-0 overflow-hidden"
                            : "hidden lg:flex lg:h-[40%] lg:min-h-0"
                    }`}
                >
                    <VisibleCases
                        runResult={runResult}
                        problem={problem}
                        loadingRun={loadingRun}
                    />
                </div>
            </div>

            {/* Right Panel - Code Editor Area */}
            <div
                className={`w-full lg:w-1/2 flex-col bg-[#1E1E1E] ${
                    mobileTab === "code"
                        ? "flex flex-1 h-full min-h-0 overflow-hidden"
                        : "hidden lg:flex lg:h-full lg:min-h-0"
                }`}
            >
                <EditorArea
                    setSubmitResult={setSubmitResult}
                    setRunResult={setRunResult}
                    problem={problem}
                    loadingRun={loadingRun}
                    loadingSubmit={loadingSubmit}
                    setLoadingRun={setLoadingRun}
                    setLoadingSubmit={setLoadingSubmit}
                />
            </div>

        </div>
    );
}

export default ProblemPage;