import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const actions = [
    {
      num: "01",
      title: "Create problem",
      desc: "Add a new coding problem with visible and hidden test cases, boilerplate, and reference solutions.",
      path: "/admin/createProblem",
      cta: "Create",
      danger: false,
    },
    {
      num: "02",
      title: "Update problem",
      desc: "Search an existing problem and edit its statement, test cases, boilerplate, or reference solutions.",
      path: "/admin/updateProblem",
      cta: "Update",
      danger: false,
    },
    {
      num: "03",
      title: "Delete problem",
      desc: "Search for a problem and permanently remove it from the platform.",
      path: "/admin/deleteProblem",
      cta: "Delete",
      danger: true,
    },
  ];

  return (
    <div className="w-full flex-1 bg-[#0B0C0E] text-[#E8E6E1]">
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <div className="space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84]">
            Admin
          </div>
          <h1 className="text-[28px] sm:text-[32px] leading-[38px] font-semibold tracking-[-0.02em] text-[#E8E6E1]">
            Problem management
          </h1>
          <p className="text-[14px] text-[#7A7D84]">
            Create, update, or remove problems on the platform.
          </p>
        </div>

        <div className="border-t border-b border-[#24272D] divide-y divide-[#24272D]">
          {actions.map((item) => (
            <div
              key={item.num}
              onClick={() => navigate(item.path)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(item.path);
                }
              }}
              className="group py-5 px-3 -mx-3 rounded-[6px] hover:bg-[#17191D] flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-colors"
            >
              <div className="flex items-baseline gap-5">
                <span className="font-mono text-[12px] text-[#7A7D84] shrink-0">
                  {item.num}
                </span>
                <div className="space-y-1">
                  <h2
                    className={`text-[15px] font-semibold ${
                      item.danger
                        ? "text-[#E5705F]"
                        : "text-[#E8E6E1] group-hover:text-white"
                    }`}
                  >
                    {item.title}
                  </h2>
                  <p className="text-[13.5px] text-[#A3A5AB] max-w-[60ch]">
                    {item.desc}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#7A7D84] group-hover:text-[#E8E6E1] shrink-0 pl-9 sm:pl-0">
                <span>{item.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
