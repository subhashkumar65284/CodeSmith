import { useSelector } from "react-redux";
import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axiosClient from "../utils/axiosClient";

export default function Profile() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [platformTotals, setPlatformTotals] = useState({
    total: 0,
    easy: 0,
    medium: 0,
    hard: 0,
  });
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadProfileData() {
      setLoadingProfile(true);
      try {
        const [profileRes, allRes, easyRes, medRes, hardRes] =
          await Promise.all([
            axiosClient.get("user/profile"),
            axiosClient.get("problem/", { params: { limit: 1 } }),
            axiosClient.get("problem/", {
              params: { difficulty: "easy", limit: 1 },
            }),
            axiosClient.get("problem/", {
              params: { difficulty: "medium", limit: 1 },
            }),
            axiosClient.get("problem/", {
              params: { difficulty: "hard", limit: 1 },
            }),
          ]);

        if (!active) return;
        setSolvedProblems(profileRes.data?.problemsSolved || []);
        setPlatformTotals({
          total: allRes.data?.totalProblems || 0,
          easy: easyRes.data?.totalProblems || 0,
          medium: medRes.data?.totalProblems || 0,
          hard: hardRes.data?.totalProblems || 0,
        });
      } catch (err) {
        console.error("Failed to load profile stats:", err);
      } finally {
        if (active) setLoadingProfile(false);
      }
    }

    loadProfileData();
    return () => {
      active = false;
    };
  }, [user]);

  const stats = useMemo(() => {
    let easy = 0;
    let medium = 0;
    let hard = 0;
    const topicCounts = {};

    solvedProblems.forEach((p) => {
      const d = (p.difficulty || "").toLowerCase();
      if (d === "easy") easy += 1;
      else if (d === "medium") medium += 1;
      else if (d === "hard") hard += 1;

      const topics = Array.isArray(p.topics)
        ? p.topics
        : typeof p.topics === "string"
          ? p.topics.split(",").map((t) => t.trim())
          : [];
      topics.forEach((t) => {
        if (!t) return;
        topicCounts[t] = (topicCounts[t] || 0) + 1;
      });
    });

    const topTopics = Object.entries(topicCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      total: solvedProblems.length || user?.problemSolved?.length || 0,
      easy,
      medium,
      hard,
      topTopics,
    };
  }, [solvedProblems, user]);

  if (!user) return null;

  const initials =
    `${user.firstName?.charAt(0) || ""}${user.lastName?.charAt(0) || ""}`.toUpperCase() ||
    "U";
  const handle = (user.email ? user.email.split("@")[0] : user.firstName || "user").toLowerCase();
  const joinDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
      })
    : null;
  const levelLabel =
    stats.total > 50 ? "Expert" : stats.total > 10 ? "Intermediate" : "Beginner";

  const maxTopicCount =
    stats.topTopics.length > 0 ? stats.topTopics[0][1] : 1;

  return (
    <div className="w-full flex-1 bg-[#0B0C0E] text-[#E8E6E1]">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-10">
          {/* Sticky 280px Left Identity Rail */}
          <aside className="w-full lg:w-[280px] lg:sticky lg:top-6 shrink-0 space-y-5">
            <div className="flex lg:flex-col items-center lg:items-start gap-4">
              <div className="w-[72px] h-[72px] rounded-[10px] bg-[#1E2126] border border-[#31353C] flex items-center justify-center font-mono text-[22px] font-semibold text-[#E8E6E1] shrink-0">
                {initials}
              </div>

              <div className="min-w-0">
                <h1 className="text-[22px] leading-[28px] font-semibold tracking-[-0.01em] text-[#E8E6E1] truncate">
                  {user.firstName} {user.lastName}
                </h1>
                <p className="font-mono text-[13px] text-[#7A7D84] lowercase truncate mt-0.5">
                  @{handle}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Link
                to="/"
                className="flex-1 h-[32px] px-3 rounded-[6px] bg-[#17191D] hover:bg-[#1E2126] border border-[#31353C] text-[13px] font-medium text-[#E8E6E1] inline-flex items-center justify-center"
              >
                Open problems
              </Link>
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="h-[32px] px-3 rounded-[6px] bg-[#17191D] hover:bg-[#1E2126] border border-[#31353C] text-[13px] font-medium text-[#E8E6E1] inline-flex items-center justify-center"
                >
                  Admin
                </Link>
              )}
            </div>

            {/* Key-Value Facts */}
            <dl className="border-t border-[#24272D] divide-y divide-[#24272D] text-[13px]">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#7A7D84]">Email</dt>
                <dd className="font-mono text-[12px] text-[#E8E6E1] truncate">
                  {user.email}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#7A7D84]">Role</dt>
                <dd className="text-[#E8E6E1]">
                  {user.role === "admin" ? "Administrator" : "Developer"}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#7A7D84]">Level</dt>
                <dd className="text-[#E8E6E1]">{levelLabel}</dd>
              </div>
              {joinDate && (
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-[#7A7D84]">Joined</dt>
                  <dd className="font-mono text-[12px] text-[#E8E6E1]">
                    {joinDate}
                  </dd>
                </div>
              )}
            </dl>
          </aside>

          {/* Fluid Right Content Column */}
          <section className="flex-1 min-w-0 w-full space-y-6">
            {/* Tabs */}
            <div className="h-[38px] flex items-center gap-6 border-b border-[#24272D]">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`h-full inline-flex items-center text-[13.5px] font-medium relative cursor-pointer ${
                  activeTab === "overview"
                    ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
                    : "text-[#7A7D84] hover:text-[#A3A5AB]"
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("solved")}
                className={`h-full inline-flex items-center gap-2 text-[13.5px] font-medium relative cursor-pointer ${
                  activeTab === "solved"
                    ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
                    : "text-[#7A7D84] hover:text-[#A3A5AB]"
                }`}
              >
                <span>Solved Problems</span>
                <span className="font-mono text-[11px] text-[#7A7D84]">
                  {stats.total}
                </span>
              </button>
            </div>

            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* One Stat Strip */}
                <div className="bg-[#111215] border border-[#24272D] rounded-[10px] grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#24272D]">
                  <div className="p-4 sm:p-5">
                    <div className="font-mono text-[26px] leading-[32px] font-semibold text-[#E8E6E1]">
                      {stats.total}
                    </div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-1">
                      Solved
                    </div>
                  </div>
                  <div className="p-4 sm:p-5">
                    <div className="font-mono text-[26px] leading-[32px] font-semibold text-[#5BB98C]">
                      {stats.easy}
                    </div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-1">
                      Easy
                    </div>
                  </div>
                  <div className="p-4 sm:p-5">
                    <div className="font-mono text-[26px] leading-[32px] font-semibold text-[#E3B04B]">
                      {stats.medium}
                    </div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-1">
                      Medium
                    </div>
                  </div>
                  <div className="p-4 sm:p-5">
                    <div className="font-mono text-[26px] leading-[32px] font-semibold text-[#E5705F]">
                      {stats.hard}
                    </div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-1">
                      Hard
                    </div>
                  </div>
                </div>

                {/* Thin 4px Breakdowns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  {/* Solved by Difficulty */}
                  <div className="space-y-3">
                    <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84]">
                      Solved by difficulty
                    </h2>
                    <div className="space-y-3">
                      {[
                        {
                          label: "Easy",
                          solved: stats.easy,
                          total: platformTotals.easy,
                          color: "bg-[#5BB98C]",
                          text: "text-[#5BB98C]",
                        },
                        {
                          label: "Medium",
                          solved: stats.medium,
                          total: platformTotals.medium,
                          color: "bg-[#E3B04B]",
                          text: "text-[#E3B04B]",
                        },
                        {
                          label: "Hard",
                          solved: stats.hard,
                          total: platformTotals.hard,
                          color: "bg-[#E5705F]",
                          text: "text-[#E5705F]",
                        },
                      ].map((row) => {
                        const pct =
                          row.total > 0
                            ? Math.min(100, (row.solved / row.total) * 100)
                            : 0;
                        return (
                          <div key={row.label} className="space-y-1.5">
                            <div className="flex items-center justify-between text-[13px]">
                              <span className={`font-medium ${row.text}`}>
                                {row.label}
                              </span>
                              <span className="font-mono text-[12px] text-[#7A7D84]">
                                <span className="text-[#E8E6E1]">
                                  {row.solved}
                                </span>
                                {row.total > 0 ? `/${row.total}` : ""}
                              </span>
                            </div>
                            <div className="h-[4px] w-full bg-[#1E2126] rounded-[2px] overflow-hidden">
                              <div
                                className={`h-full ${row.color}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Top Topics */}
                  <div className="space-y-3">
                    <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84]">
                      Top topics
                    </h2>
                    {loadingProfile ? (
                      <div className="space-y-3">
                        <div className="h-5 bg-[#17191D] rounded-[4px]" />
                        <div className="h-5 bg-[#17191D] rounded-[4px]" />
                        <div className="h-5 bg-[#17191D] rounded-[4px]" />
                      </div>
                    ) : stats.topTopics.length === 0 ? (
                      <p className="text-[13px] text-[#7A7D84]">
                        No topic data yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {stats.topTopics.map(([topic, count]) => {
                          const pct = (count / maxTopicCount) * 100;
                          return (
                            <div key={topic} className="space-y-1.5">
                              <div className="flex items-center justify-between text-[13px]">
                                <span className="capitalize text-[#A3A5AB]">
                                  {topic}
                                </span>
                                <span className="font-mono text-[12px] text-[#E8E6E1]">
                                  {count}
                                </span>
                              </div>
                              <div className="h-[4px] w-full bg-[#1E2126] rounded-[2px] overflow-hidden">
                                <div
                                  className="h-full bg-[#C6F135]"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Solved Table Preview */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84]">
                      Solved problems
                    </h2>
                    {solvedProblems.length > 6 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("solved")}
                        className="text-[12px] text-[#A3A5AB] hover:text-[#E8E6E1] cursor-pointer"
                      >
                        View all
                      </button>
                    )}
                  </div>

                  {loadingProfile ? (
                    <div className="space-y-2">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-[44px] bg-[#17191D] rounded-[4px]"
                        />
                      ))}
                    </div>
                  ) : solvedProblems.length === 0 ? (
                    <div className="py-6 border-t border-[#24272D] flex items-center gap-3 text-[13.5px] text-[#7A7D84]">
                      <span>No submissions yet.</span>
                      <Link
                        to="/"
                        className="text-[#E8E6E1] underline underline-offset-4 hover:text-[#C6F135]"
                      >
                        Open a problem
                      </Link>
                    </div>
                  ) : (
                    <SolvedTable
                      problems={solvedProblems.slice(0, 6)}
                      onSelect={(id) => navigate(`/problem/${id}`)}
                    />
                  )}
                </div>
              </div>
            )}

            {activeTab === "solved" && (
              <div>
                {loadingProfile ? (
                  <div className="space-y-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-[44px] bg-[#17191D] rounded-[4px]"
                      />
                    ))}
                  </div>
                ) : solvedProblems.length === 0 ? (
                  <div className="py-8 flex items-center gap-3 text-[13.5px] text-[#7A7D84]">
                    <span>No submissions yet.</span>
                    <Link
                      to="/"
                      className="text-[#E8E6E1] underline underline-offset-4 hover:text-[#C6F135]"
                    >
                      Open a problem
                    </Link>
                  </div>
                ) : (
                  <SolvedTable
                    problems={solvedProblems}
                    onSelect={(id) => navigate(`/problem/${id}`)}
                  />
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function SolvedTable({ problems, onSelect }) {
  const getDiffColor = (d) => {
    const val = (d || "").toLowerCase();
    if (val === "easy") return "text-[#5BB98C]";
    if (val === "medium") return "text-[#E3B04B]";
    if (val === "hard") return "text-[#E5705F]";
    return "text-[#A3A5AB]";
  };

  return (
    <div className="border-t border-b border-[#24272D] overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="h-[36px] border-b border-[#24272D] font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84]">
            <th className="pl-3 pr-3 font-medium">Title</th>
            <th className="w-[96px] px-3 font-medium">Difficulty</th>
            <th className="w-[200px] pl-3 pr-3 font-medium hidden sm:table-cell">
              Topics
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#24272D]">
          {problems.map((prob) => {
            const topics = Array.isArray(prob.topics) ? prob.topics : [];
            const visible = topics.slice(0, 2);
            const extra = topics.length - visible.length;

            return (
              <tr
                key={prob._id}
                tabIndex={0}
                onClick={() => onSelect(prob._id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(prob._id);
                  }
                }}
                className="group h-[44px] hover:bg-[#17191D] focus-visible:bg-[#17191D] focus-visible:outline-none cursor-pointer transition-colors"
              >
                <td className="pl-3 pr-3 border-l-2 border-l-transparent group-hover:border-l-[#C6F135] text-[13.5px] font-medium text-[#E8E6E1]">
                  {prob.title}
                </td>
                <td
                  className={`px-3 text-[13px] font-medium capitalize ${getDiffColor(prob.difficulty)}`}
                >
                  {prob.difficulty}
                </td>
                <td className="pl-3 pr-3 hidden sm:table-cell">
                  <div className="flex items-center gap-1.5">
                    {visible.map((t, i) => (
                      <span
                        key={i}
                        className="font-mono text-[11px] bg-[#1E2126] text-[#A3A5AB] px-2 py-0.5 rounded-[4px]"
                      >
                        {t}
                      </span>
                    ))}
                    {extra > 0 && (
                      <span className="font-mono text-[11px] bg-[#1E2126] text-[#7A7D84] px-1.5 py-0.5 rounded-[4px]">
                        +{extra}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
