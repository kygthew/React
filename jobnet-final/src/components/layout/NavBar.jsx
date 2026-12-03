import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useFavorites } from "../../hooks/useFavorites";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";
import { useToast } from "../../hooks/useToast";
import { initials } from "../../utils/format";

const PUBLIC_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/jobs", label: "Jobs" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/about", label: "About" },
];

const PRIVATE_LINKS = [
  { to: "/resumes", label: "Resumes" },
  { to: "/applications", label: "Applications" },
];

const linkClass = ({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`;

function NavBar() {
  const { user, initializing, logout } = useAuth();
  const { favorites } = useFavorites();
  const { notify } = useToast();
  const online = useOnlineStatus();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  async function handleLogout() {
    try {
      await logout();
      close();
      notify("You have been logged out.", "info");
      navigate("/");
    } catch {
      notify("Could not log out. Please try again.", "error");
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/" onClick={close}>
          <span className="brand-icon" aria-hidden="true">✳</span>
          <span>JobNet<span className="brand-dot">.</span></span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "×" : "☰"}
        </button>

        <nav id="main-nav" className={`nav ${open ? "nav-open" : ""}`} aria-label="Main navigation">
          <div className="nav-links">
            {[...PUBLIC_LINKS, ...(user ? PRIVATE_LINKS : [])].map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass} onClick={close}>
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="nav-actions">
            <span className={`status-pill ${online ? "is-online" : "is-offline"}`} role="status">
              <span className="status-dot" />
              {online ? "Online" : "Offline"}
            </span>

            <Link className="saved-link" to={user ? "/profile#favorites" : "/jobs"} onClick={close} title="Saved jobs">
              ♥ <span>{favorites.length}</span>
            </Link>

            {initializing ? (
              <span className="nav-skeleton" aria-label="Checking session" />
            ) : user ? (
              <>
                <NavLink to="/profile" className="user-chip" onClick={close} title={user.email}>
                  <span className="avatar">{initials(user.displayName)}</span>
                  <span className="user-name">{user.displayName}</span>
                </NavLink>
                <button type="button" className="button button-ghost button-small" onClick={handleLogout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass} onClick={close}>Log in</NavLink>
                <Link to="/signup" className="button button-primary button-small" onClick={close}>
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
