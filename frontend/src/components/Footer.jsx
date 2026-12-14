import { Link } from "react-router";
import { useSelector } from "react-redux";

export default function Footer() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  return (
    <footer className="w-full h-[40px] bg-[#0B0C0E] border-t border-[#24272D] shrink-0">
      <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between font-mono text-[11px] text-[#7A7D84]">
        <div className="flex items-center gap-4">
          <span>codesmith</span>
          <span className="text-[#31353C]">/</span>
          <Link to="/" className="hover:text-[#E8E6E1]">
            Problems
          </Link>
          <Link to="/aboutUs" className="hover:text-[#E8E6E1]">
            About
          </Link>
          {isAuthenticated && (
            <Link to="/profile" className="hover:text-[#E8E6E1]">
              Profile
            </Link>
          )}
          {isAuthenticated && user?.role === "admin" && (
            <Link to="/admin" className="hover:text-[#E8E6E1]">
              Admin
            </Link>
          )}
        </div>
        <span className="hidden sm:inline text-[#7A7D84]">
          C++ · Java · Python
        </span>
      </div>
    </footer>
  );
}
