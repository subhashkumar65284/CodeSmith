import { useState, useRef, useEffect } from "react";
import { Menu, X, Search } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../slices/authSlice";
import { useNavigate, NavLink, useLocation } from "react-router";
import Wordmark from "./Wordmark";

export default function Navbar() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navSearch, setNavSearch] = useState("");
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  const initials =
    `${user?.firstName?.charAt(0) || ""}${user?.lastName?.charAt(0) || ""}`.toUpperCase() ||
    "U";

  // Close menus on Escape or outside click
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMobileMenuOpen(false);
        searchInputRef.current?.blur();
      }
      if (
        e.key === "/" &&
        location.pathname !== "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          document.activeElement?.tagName
        ) &&
        !document.activeElement?.isContentEditable
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [location.pathname]);

  const handleNavSearchSubmit = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const q = navSearch.trim();
    if (q) {
      navigate(`/?search=${encodeURIComponent(q)}`);
      setNavSearch("");
      searchInputRef.current?.blur();
    } else {
      navigate("/");
    }
  };

  const onLogoutClick = () => {
    setMenuOpen(false);
    setMobileMenuOpen(false);
    dispatch(logoutUser());
  };

  return (
    <header className="w-full h-[56px] bg-[#0B0C0E] border-b border-[#24272D] relative z-40 shrink-0">
      <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Wordmark + Primary Nav */}
        <div className="flex items-center gap-8 h-full">
          <Wordmark to={isAuthenticated ? "/" : "/aboutUs"} />

          <nav className="hidden md:flex items-center gap-6 h-full">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `h-full inline-flex items-center text-[13.5px] font-medium relative ${
                  isActive
                    ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
                    : "text-[#7A7D84] hover:text-[#A3A5AB]"
                }`
              }
            >
              Problems
            </NavLink>
            <NavLink
              to="/aboutUs"
              className={({ isActive }) =>
                `h-full inline-flex items-center text-[13.5px] font-medium relative ${
                  isActive
                    ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
                    : "text-[#7A7D84] hover:text-[#A3A5AB]"
                }`
              }
            >
              About
            </NavLink>
            {isAuthenticated && user?.role === "admin" && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `h-full inline-flex items-center text-[13.5px] font-medium relative ${
                    isActive
                      ? "text-[#E8E6E1] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#C6F135]"
                      : "text-[#7A7D84] hover:text-[#A3A5AB]"
                  }`
                }
              >
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        {/* Right: Quick search (off Home) + Auth / Avatar */}
        <div className="flex items-center gap-3">
          {isAuthenticated && location.pathname !== "/" && (
            <form onSubmit={handleNavSearchSubmit} className="hidden sm:block relative">
              <Search
                className="w-4 h-4 text-[#7A7D84] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                ref={searchInputRef}
                type="text"
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                placeholder="Search problems"
                className="w-[200px] lg:w-[220px] h-[32px] bg-[#111215] border border-[#31353C] rounded-[6px] pl-8 pr-7 text-[13px] text-[#E8E6E1] placeholder:text-[#7A7D84] focus:outline-none focus:border-[#C6F135]"
              />
              <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#7A7D84] bg-[#1E2126] px-1.5 py-0.5 rounded-[4px] leading-none">
                /
              </kbd>
            </form>
          )}

          {isAuthenticated ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-label="Account menu"
                className="w-[28px] h-[28px] rounded-[6px] bg-[#1E2126] border border-[#31353C] hover:border-[#7A7D84] flex items-center justify-center font-mono text-[11px] font-medium text-[#E8E6E1] cursor-pointer"
              >
                {initials}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-[200px] bg-[#17191D] border border-[#31353C] rounded-[6px] popover-shadow py-1 z-50">
                  <div className="px-3 py-2 border-b border-[#24272D]">
                    <p className="text-[13px] font-medium text-[#E8E6E1] truncate">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="font-mono text-[11px] text-[#7A7D84] truncate">
                      {user?.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/profile");
                    }}
                    className="w-full text-left px-3 py-1.5 text-[13px] text-[#A3A5AB] hover:text-[#E8E6E1] hover:bg-[#1E2126] cursor-pointer"
                  >
                    Profile
                  </button>
                  {user?.role === "admin" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/admin");
                      }}
                      className="w-full text-left px-3 py-1.5 text-[13px] text-[#A3A5AB] hover:text-[#E8E6E1] hover:bg-[#1E2126] cursor-pointer"
                    >
                      Admin dashboard
                    </button>
                  )}
                  <div className="my-1 border-t border-[#24272D]" />
                  <button
                    type="button"
                    onClick={onLogoutClick}
                    className="w-full text-left px-3 py-1.5 text-[13px] text-[#E5705F] hover:bg-[#1E2126] cursor-pointer"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="h-[32px] px-[14px] rounded-[6px] text-[13px] font-medium text-[#A3A5AB] hover:text-[#E8E6E1] cursor-pointer"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="h-[32px] px-[14px] rounded-[6px] text-[13px] font-medium bg-[#C6F135] hover:bg-[#D6FF52] text-[#0B0C0E] cursor-pointer"
              >
                Sign up
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden w-[32px] h-[32px] rounded-[6px] bg-[#17191D] border border-[#31353C] flex items-center justify-center text-[#A3A5AB] hover:text-[#E8E6E1] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#111215] border-b border-[#24272D] px-4 py-3 space-y-1 popover-shadow">
          <NavLink
            to="/"
            end
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-[6px] text-[13.5px] font-medium ${
                isActive
                  ? "bg-[#17191D] text-[#E8E6E1] border-l-2 border-[#C6F135]"
                  : "text-[#A3A5AB] hover:bg-[#17191D] hover:text-[#E8E6E1]"
              }`
            }
          >
            Problems
          </NavLink>
          <NavLink
            to="/aboutUs"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-[6px] text-[13.5px] font-medium ${
                isActive
                  ? "bg-[#17191D] text-[#E8E6E1] border-l-2 border-[#C6F135]"
                  : "text-[#A3A5AB] hover:bg-[#17191D] hover:text-[#E8E6E1]"
              }`
            }
          >
            About
          </NavLink>
          {isAuthenticated && user?.role === "admin" && (
            <NavLink
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-[6px] text-[13.5px] font-medium ${
                  isActive
                    ? "bg-[#17191D] text-[#E8E6E1] border-l-2 border-[#C6F135]"
                    : "text-[#A3A5AB] hover:bg-[#17191D] hover:text-[#E8E6E1]"
                }`
              }
            >
              Admin
            </NavLink>
          )}
          {!isAuthenticated && (
            <div className="pt-2 mt-2 border-t border-[#24272D] flex gap-2">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="flex-1 h-[32px] rounded-[6px] bg-[#17191D] border border-[#31353C] text-[13px] font-medium text-[#E8E6E1] cursor-pointer"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="flex-1 h-[32px] rounded-[6px] bg-[#C6F135] text-[13px] font-medium text-[#0B0C0E] cursor-pointer"
              >
                Sign up
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
