
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Login from "../pages/Login";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";
import logo from "../assets/img/campusconnectlogo.png";

function Navbar() {
  const { user, logout, loginOpen, openLogin, closeLogin } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      closeMenu();
      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `block rounded-lg px-4 py-3 text-sm font-medium transition-colors duration-200 md:rounded-full ${
      isActive
        ? "bg-white/20 text-white"
        : "text-white/90 hover:bg-white/10 hover:text-white"
    }`;

  const userInitial = user?.full_name?.charAt(0).toUpperCase() || "U";

  return (
    <>
      <header className="sticky top-0 z-40">
        <nav className="bg-[#8B0000] shadow-md">
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between px-4 py-3 md:grid md:grid-cols-[1fr_auto_1fr] md:px-6 lg:px-10">

            {/* Logo */}
            <Link
              to="/"
              onClick={closeMenu}
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
              className="whitespace-nowrap font-head text-lg font-bold tracking-wide text-white no-underline sm:text-xl lg:text-2xl"
            >
              <img
                src={logo}
                alt=""
                style={{
                  height: 20,
                  width: 20,
                  objectFit: "cover",
                  transform: "scale(4)",
                }}
                className="shrink-0"
              />
              <span>CampusConnect</span>
            </Link>

            {/* Bell, profile dropdown, hamburger, auth buttons */}
            <div className="flex items-center justify-end gap-2 md:order-3 md:gap-3">
              {user && <NotificationBell />}

              {/* Profile Dropdown */}
              {user && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileOpen(!profileOpen)}
                    aria-expanded={profileOpen}
                    className="flex items-center gap-2 rounded-full bg-black/20 py-2 pl-2 pr-3 text-xs font-medium text-white transition-all hover:bg-white/15"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-[#8B0000]">
                      {userInitial}
                    </span>

                    <span className="hidden sm:inline">
                      {user.full_name}
                    </span>

                    <span className="text-xs">
                      {profileOpen ? "▲" : "▼"}
                    </span>
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl bg-white py-2 shadow-xl ring-1 ring-black/10">
                      <NavLink
                        to="/my"
                        onClick={closeMenu}
                        className={({ isActive }) =>
                          `block px-4 py-3 text-sm font-medium transition-colors ${
                            isActive
                              ? "bg-red-50 text-[#8B0000]"
                              : "text-gray-700 hover:bg-gray-100"
                          }`
                        }
                      >
                        My Activity
                      </NavLink>

                      <NavLink
                        to="/settings"
                        onClick={closeMenu}
                        className={({ isActive }) =>
                          `block px-4 py-3 text-sm font-medium transition-colors ${
                            isActive
                              ? "bg-red-50 text-[#8B0000]"
                              : "text-gray-700 hover:bg-gray-100"
                          }`
                        }
                      >
                        Profile Settings
                      </NavLink>
                    </div>
                  )}
                </div>
              )}

              {/* Desktop Authentication */}
              <div className="hidden items-center gap-3 md:flex">
                {!user ? (
                  <>
                    <button
                      type="button"
                      onClick={openLogin}
                      className="rounded-full px-4 py-1.5 text-sm font-semibold text-white hover:bg-white/10"
                    >
                      Log in
                    </button>

                    <Link
                      to="/register"
                      className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#8B0000] hover:bg-slate-100"
                    >
                      Register
                    </Link>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="rounded-full bg-white px-4 py-2.5 text-sm font-bold text-[#8B0000] hover:bg-slate-100 disabled:opacity-50"
                  >
                    {loggingOut ? "Logging out..." : "Log out"}
                  </button>
                )}
              </div>

              {/* Hamburger */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(!menuOpen);
                  setProfileOpen(false);
                }}
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                className="flex size-10 items-center justify-center rounded-full bg-black/20 text-xl text-white hover:bg-white/20 md:hidden"
              >
                {menuOpen ? "✕" : "☰"}
              </button>
            </div>

            {/* Navigation Links */}
            <ul
              className={`${
                menuOpen ? "flex" : "hidden"
              } order-3 mt-3 w-full list-none flex-col gap-1 border-t border-white/20 p-0 pt-3 md:order-2 md:mt-0 md:flex md:w-auto md:flex-row md:items-center md:justify-center md:border-0 md:pt-0`}
            >
              <li>
                <NavLink to="/" end onClick={closeMenu} className={navLinkClass}>
                  Home
                </NavLink>
              </li>

              <li>
                <NavLink to="/browse" end onClick={closeMenu} className={navLinkClass}>
                  Browse
                </NavLink>
              </li>

              {user && (
                <li>
                  <NavLink to="/report" onClick={closeMenu} className={navLinkClass}>
                    Report an item
                  </NavLink>
                </li>
              )}

              {user?.role === "admin" && (
                <li>
                  <NavLink to="/admin" onClick={closeMenu} className={navLinkClass}>
                    Admin
                  </NavLink>
                </li>
              )}

              <li>
                <NavLink to="/about" onClick={closeMenu} className={navLinkClass}>
                  About
                </NavLink>
              </li>

              {/* Mobile Authentication */}
              <li className="mt-2 flex gap-2 border-t border-white/20 pt-3 md:hidden">
                {!user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        openLogin();
                      }}
                      className="flex-1 rounded-lg border border-white/40 py-2.5 text-sm font-semibold text-white"
                    >
                      Log in
                    </button>

                    <Link
                      to="/register"
                      onClick={closeMenu}
                      className="flex-1 rounded-lg bg-white py-2.5 text-center text-sm font-bold text-[#8B0000]"
                    >
                      Register
                    </Link>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex-1 rounded-lg bg-white py-2.5 text-sm font-bold text-[#8B0000] disabled:opacity-50"
                  >
                    {loggingOut ? "Logging out..." : "Log out"}
                  </button>
                )}
              </li>
            </ul>
          </div>
        </nav>
      </header>

      {loginOpen && <Login onClose={closeLogin} />}
    </>
  );
}

export default Navbar;
