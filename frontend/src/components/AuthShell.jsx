import Wordmark from "./Wordmark";

export default function AuthShell({ children }) {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-[#0B0C0E] text-[#E8E6E1]">
      {/* Left Form Panel */}
      <div className="bg-[#111215] lg:border-r lg:border-[#24272D] px-6 sm:px-12 py-8 flex flex-col justify-between">
        <div>
          <Wordmark to="/aboutUs" />
        </div>

        <div className="w-full max-w-[360px] mx-auto my-auto py-10">
          {children}
        </div>

        <div className="font-mono text-[11px] text-[#7A7D84]">
          codesmith · online judge
        </div>
      </div>

      {/* Right Product Proof Panel (hidden < 1024px / 900px) */}
      <div className="hidden lg:flex bg-[#0B0C0E] p-12 flex-col justify-center items-center">
        <div className="w-full max-w-[460px] space-y-6">
          <div className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A7D84]">
            Today on CodeSmith
          </div>

          <div className="bg-[#111215] border border-[#24272D] rounded-[10px] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#24272D] flex items-center justify-between font-mono text-[12px] text-[#7A7D84]">
              <span>solution.py</span>
              <span>Python</span>
            </div>

            <pre className="p-4 font-mono text-[12.5px] leading-[20px] text-[#E8E6E1] overflow-x-auto">
              <code>
                <span className="text-[#E58F6B]">class</span>{" "}
                <span className="text-[#86B6E8]">Solution</span>:{"\n"}
                {"  "}
                <span className="text-[#E58F6B]">def</span>{" "}
                lengthOfLongestSubstring(self, s):{"\n"}
                {"    "}seen = {"{}"}
                {"\n"}
                {"    "}left = best = <span className="text-[#E3C275]">0</span>
                {"\n"}
                {"    "}
                <span className="text-[#E58F6B]">for</span> right, ch{" "}
                <span className="text-[#E58F6B]">in</span> enumerate(s):{"\n"}
                {"      "}
                <span className="text-[#E58F6B]">if</span> ch{" "}
                <span className="text-[#E58F6B]">in</span> seen{" "}
                <span className="text-[#E58F6B]">and</span> seen[ch] &gt;= left:
                {"\n"}
                {"        "}left = seen[ch] +{" "}
                <span className="text-[#E3C275]">1</span>
                {"\n"}
                {"      "}seen[ch] = right{"\n"}
                {"      "}best = max(best, right - left +{" "}
                <span className="text-[#E3C275]">1</span>){"\n"}
                {"    "}
                <span className="text-[#E58F6B]">return</span> best
              </code>
            </pre>

            <div className="border-t border-[#24272D] border-l-2 border-l-[#5BB98C] bg-[#0B0C0E] px-4 py-3">
              <div className="text-[13.5px] font-semibold text-[#5BB98C]">
                Accepted
              </div>
              <div className="font-mono text-[11.5px] text-[#7A7D84] mt-0.5">
                3 / 3 cases · 18 ms · 42.1 MB
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 pt-2 border-t border-[#24272D]">
            <div className="pr-4">
              <div className="font-mono text-[18px] font-semibold text-[#E8E6E1]">
                3
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-0.5">
                Languages
              </div>
            </div>
            <div className="px-4 border-l border-[#24272D]">
              <div className="font-mono text-[18px] font-semibold text-[#E8E6E1]">
                Monaco
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-0.5">
                Editor
              </div>
            </div>
            <div className="pl-4 border-l border-[#24272D]">
              <div className="font-mono text-[18px] font-semibold text-[#E8E6E1]">
                &lt;1s
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7A7D84] mt-0.5">
                Judge Time
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
