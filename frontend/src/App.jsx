import { Routes, Route, Navigate, useLocation } from "react-router";
import Home from "./pages/Home";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { useSelector, useDispatch } from "react-redux";
import { useEffect } from "react";
import { checkAuth } from "./slices/authSlice";
import AdminDashboard from "./pages/AdminDashboard";
import AdminCreateProblem from "./pages/AdminCreateProblem";
import AdminUpdateProblem from "./pages/AdminUpdateProblem";
import AdminDeleteProblem from "./pages/AdminDeleteProblem";
import ProblemPage from "./pages/ProblemPage";
import Profile from "./pages/Profile";
import Landing from "./pages/Landing";

function App() {
  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const location = useLocation();

  const isSolvePage = location.pathname.startsWith("/problem/");
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/signup";
  const showNavbar =
    !isSolvePage && (isAuthenticated || location.pathname === "/aboutUs");
  const showFooter = !isSolvePage && !isAuthPage && showNavbar;

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="w-screen h-screen bg-[#0B0C0E] flex items-center justify-center">
        <div className="flex items-center gap-3 font-mono text-[13px] text-[#7A7D84]">
          <span className="inline-block w-3 h-3 rounded-full border border-[#31353C] border-t-[#C6F135] animate-spin" />
          <span>Loading workspace</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#E8E6E1] flex flex-col">
      {showNavbar && <Navbar />}
      <main
        className={
          isSolvePage
            ? "flex-1 w-full min-h-0 flex flex-col"
            : isAuthPage
            ? "flex-1 w-full min-h-screen flex flex-col"
            : "flex-1 w-full flex flex-col"
        }
      >
        <Routes>
          <Route
            path="/"
            element={isAuthenticated ? <Home /> : <Navigate to="/signup" />}
          />

          <Route
            path="/signup"
            element={isAuthenticated ? <Navigate to="/" /> : <SignUp />}
          />

          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to="/" /> : <Login />}
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              isAuthenticated && user?.role === "admin" ? (
                <AdminDashboard />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/admin/createProblem"
            element={
              isAuthenticated && user?.role === "admin" ? (
                <AdminCreateProblem />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/admin/updateProblem"
            element={
              isAuthenticated && user?.role === "admin" ? (
                <AdminUpdateProblem />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/admin/deleteProblem"
            element={
              isAuthenticated && user?.role === "admin" ? (
                <AdminDeleteProblem />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          {/* Problem Routes */}
          <Route
            path="/problem/:Pid"
            element={isAuthenticated ? <ProblemPage /> : <Navigate to="/signup" />}
          />

          <Route
            path="/profile"
            element={isAuthenticated ? <Profile /> : <Navigate to="/login" />}
          />
          <Route path="/aboutUs" element={<Landing />} />
        </Routes>
      </main>
      {showFooter && <Footer />}
    </div>
  );
}

export default App;
