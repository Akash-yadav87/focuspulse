import { Eye, Sun, Moon } from "lucide-react";

export default function Navbar({ activePage, onNavigate, theme, onToggleTheme }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button className="brand" onClick={() => onNavigate("landing")}>
          <span className="brand-icon">
            <Eye size={18} />
          </span>
          <span>FocusPulse</span>
          <span className="brand-badge">Local</span>
        </button>

        <nav className="nav-actions">
          <button
            className={`nav-link ${activePage === "landing" ? "active" : ""}`}
            onClick={() => onNavigate("landing")}
          >
            Overview
          </button>
          <button
            className={`nav-link ${activePage === "dashboard" ? "active" : ""}`}
            onClick={() => onNavigate("dashboard")}
          >
            Dashboard
          </button>
          <button
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            title="Toggle dark/light theme"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </nav>
      </div>
    </header>
  );
}