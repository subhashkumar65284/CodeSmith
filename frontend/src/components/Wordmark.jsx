import { Link } from "react-router";

export default function Wordmark({ to = "/", compact = false }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center font-mono font-semibold tracking-[-0.02em] text-[#E8E6E1] hover:text-white select-none rounded-[4px]"
    >
      <span className={compact ? "text-[14px]" : "text-[15px]"}>codesmith</span>
      <span
        aria-hidden="true"
        className={`inline-block bg-[#C6F135] ml-1 ${
          compact ? "w-[6px] h-[14px]" : "w-[7px] h-[15px]"
        }`}
      />
    </Link>
  );
}
