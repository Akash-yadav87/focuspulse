import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/DashboardPage";

export default function App() {
  const [activePage, setActivePage] = useState("landing");
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("focuspulse-theme") || "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("focuspulse-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <>
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {activePage === "landing" ? (
        <LandingPage onStart={() => setActivePage("dashboard")} />
      ) : (
        <DashboardPage />
      )}

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            © {new Date().getFullYear()} <strong>FocusPulse</strong> · Built by{" "}
            <a
              href="https://www.instagram.com/_akash_yadav87/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "var(--accent)",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Akash Yadav
            </a>
            . Runs 100% locally in your browser.
          </div>
          <div className="footer-links">
            <a
              href="https://www.instagram.com/_akash_yadav87/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
              title="Instagram"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              @_akash_yadav87
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}