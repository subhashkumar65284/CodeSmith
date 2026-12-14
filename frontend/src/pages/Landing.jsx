import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import axiosClient from "../utils/axiosClient";

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [totalProblems, setTotalProblems] = useState(null);

  useEffect(() => {
    let active = true;
    axiosClient
      .get("problem/", { params: { limit: 1 } })
      .then((res) => {
        if (active && typeof res.data?.totalProblems === "number") {
          setTotalProblems(res.data.totalProblems);
        }
      })
      .catch(() => {
        // Public visitors might not be authenticated if problem/ requires auth
      });
    return () => {
      active = false;
    };
  }, []);

  const steps = [
    {
      num: "01",
      title: "Pick a problem",
      desc: "Filter by difficulty and topic, or jump straight into a random challenge.",
    },
    {
      num: "02",
      title: "Write and run",
      desc: "Test against visible sample cases in a full-bleed Monaco editor with instant feedback.",
    },
    {
      num: "03",
      title: "Submit and track",
      desc: "Run against hidden test cases, inspect runtime and memory, and track your solved set.",
    },
  ];

  return (
    <div className="w-full flex-1 bg-[#0B0C0E] text-[#E8E6E1]">
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-12 sm:py-20 space-y-20 sm:space-y-24">
        {/* Hero Headline & Intro */}
        <section className="space-y-8">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
            <span>About</span>
            <span>CodeSmith</span>
          </div>

          <h1 className="text-[36px] sm:text-[56px] leading-[1.07] font-semibold tracking-[-0.03em] text-[#E8E6E1] max-w-[16ch]">
            We built the place we wanted to{" "}
            <span className="font-editorial font-normal text-[#C6F135]">
              practice
            </span>{" "}
            in.
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-[68ch] md:max-w-none text-[14.5px] leading-[23px] text-[#A3A5AB]">
            <p className="max-w-[68ch]">
              CodeSmith is a focused coding platform built around the problem
              statement and the editor. No noisy feeds, no decorative clutter —
              just a clean space to read, think, and write solutions.
            </p>
            <p className="max-w-[68ch]">
              Write code in C++, Java, or Python inside an integrated Monaco
              workspace, verify against sample cases in seconds, and keep a
              record of every submission.
            </p>
          </div>
        </section>

        {/* Numbers / Capabilities Strip */}
        <section className="border-t border-b border-[#24272D] py-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-6 sm:divide-x divide-[#24272D]">
            {totalProblems !== null && (
              <div className="sm:pr-6">
                <div className="font-mono text-[32px] sm:text-[40px] leading-[44px] font-semibold text-[#E8E6E1]">
                  {totalProblems}
                </div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-1">
                  Problems
                </div>
              </div>
            )}
            <div className={totalProblems !== null ? "sm:px-6" : "sm:pr-6"}>
              <div className="font-mono text-[32px] sm:text-[40px] leading-[44px] font-semibold text-[#E8E6E1]">
                3
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-1">
                Languages
              </div>
            </div>
            <div className="sm:px-6">
              <div className="font-mono text-[32px] sm:text-[40px] leading-[44px] font-semibold text-[#E8E6E1]">
                Monaco
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-1">
                Code Editor
              </div>
            </div>
            <div className="sm:pl-6">
              <div className="font-mono text-[32px] sm:text-[40px] leading-[44px] font-semibold text-[#E8E6E1]">
                &lt;1s
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-1">
                Judge Feedback
              </div>
            </div>
          </div>
        </section>

        {/* How It Works - Numbered Rows */}
        <section className="space-y-4">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84]">
            How it works
          </h2>
          <div className="border-t border-[#24272D] divide-y divide-[#24272D]">
            {steps.map((step) => (
              <div
                key={step.num}
                className="py-5 grid grid-cols-[40px_1fr] sm:grid-cols-[56px_220px_1fr] gap-3 sm:gap-6 items-baseline"
              >
                <span className="font-mono text-[12px] text-[#7A7D84]">
                  {step.num}
                </span>
                <h3 className="text-[15px] font-semibold text-[#E8E6E1]">
                  {step.title}
                </h3>
                <p className="col-start-2 sm:col-start-3 text-[13.5px] leading-[21px] text-[#A3A5AB]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Quiet Ending CTA */}
        <section className="pt-4 border-t border-[#24272D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[14px] text-[#A3A5AB]">
            Practice problems. Submit code. See what passes.
          </p>
          <div>
            <button
              type="button"
              onClick={() => navigate(isAuthenticated ? "/" : "/signup")}
              className="h-[36px] px-4 rounded-[6px] bg-[#C6F135] hover:bg-[#D6FF52] text-[#0B0C0E] text-[13px] font-medium cursor-pointer"
            >
              {isAuthenticated ? "Open problems" : "Create an account"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
