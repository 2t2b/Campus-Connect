import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Login from "../pages/Login";
import { useAuth } from "../components/AuthContext";
import NotificationBell from "./NotificationBell";

function Navbar() {
  const { user, logout, loginOpen, openLogin, closeLogin } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `rounded-full px-4 py-3 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? "bg-white/20 text-white"
        : "text-white/90 hover:bg-white/10 hover:text-white"
    }`;

  const userInitial = user?.full_name?.charAt(0).toUpperCase() || "U";

  return (
    <>
      <header className="sticky top-0 z-40">
        <nav className="bg-[#8B0000] shadow-md">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-3 px-6 py-4 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-10">
            <div className="flex justify-start">
              <Link
                to="/"
                className="font-head text-xl font-bold tracking-wide text-white no-underline transition-colors duration-200 hover:text-slate-200 lg:text-2xl"
              >
                CampusConnect
              </Link>
            </div>

            <ul className="m-0 flex list-none flex-wrap items-center justify-center gap-1.5 p-0 lg:gap-2">
              <li>
                <NavLink to="/" end className={navLinkClass}>
                  Home
                </NavLink>
              </li>

              <li>
                <NavLink to="/browse" end className={navLinkClass}>
                  Browse
                </NavLink>
              </li>

              {user && (
                <li>
                  <NavLink to="/report" className={navLinkClass}>
                    Report an item
                  </NavLink>
                </li>
              )}

              {user?.role === "admin" && (
                <li>
                  <NavLink to="/admin" className={navLinkClass}>
                    Admin
                  </NavLink>
                </li>
              )}

              <li>
                <NavLink to="/about" className={navLinkClass}>
                  About
                </NavLink>
              </li>
            </ul>

            <div className="flex items-center justify-end gap-3">
              {!user ? (
                <>
                  <button
                    type="button"
                    onClick={openLogin}
                    className="rounded-full px-4 py-1.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10"
                  >
                    Log in
                  </button>

                  <Link
                    to="/register"
                    className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#8B0000] no-underline shadow-sm transition-all duration-200 hover:bg-slate-100"
                  >
                    Register
                  </Link>
                </>
              ) : (
                <>
                  <NotificationBell />
                  <NavLink
                    to="/my"
                    title="View My Activity"
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-full py-2 pl-2 pr-3.5 text-xs font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-white/25 text-white ring-1 ring-white/40"
                          : "bg-black/20 text-white/95 hover:bg-white/15 hover:text-white"
                      }`
                    }
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-[#8B0000]">
                      {userInitial}
                    </span>
                    <span className="hidden sm:inline">{user.full_name}</span>
                  </NavLink>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="rounded-full bg-white px-4 py-2.5 text-sm font-bold text-[#8B0000] shadow-sm transition-all duration-200 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loggingOut ? "Logging out..." : "Log out"}
                  </button>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>

      {loginOpen && <Login onClose={closeLogin} />}
    </>
  );
}

export default Navbar;
