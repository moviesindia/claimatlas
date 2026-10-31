import { useEffect, useState } from "react";
import {
  ArrowRight, CheckCircle2, CircleDot, Moon, Plus, Sun,
} from "lucide-react";
import { ResearchProvider, useResearch } from "./context/ResearchContext";
import { ResearchProgress } from "./features/research/ResearchProgress";
import { useHealth } from "./hooks/useHealth";
import { DashboardPage } from "./pages/DashboardPage";
import { LandingPage } from "./pages/LandingPage";

type Theme = "light" | "dark";

function readInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem("claimatlas-theme") ?? window.localStorage.getItem("truthlens-theme");
    return saved === "light" ? "light" : "dark";
  } catch {
    return "light";
  }
}

function Shell() {
  const { phase, reset } = useResearch();
  const { health, error } = useHealth();
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const connected = !!health && !error;
  const isLanding = phase === "idle";

  useEffect(() => {
    try { window.localStorage.setItem("claimatlas-theme", theme); } catch { /* Theme still works for this session. */ }
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute("content", theme === "dark" ? "#10141c" : "#f5f7fa");
  }, [theme]);

  return (
    <div className="app-root" data-theme={theme}>
      <a className="tl-skip-link" href="#main-content">Skip to main content</a>
      <div className="tl-site-frame">
        <header className="tl-topbar">
          <div className="tl-topbar__inner">
            <button type="button" onClick={reset} className="tl-brand" aria-label="ClaimAtlas home">
              <img className="tl-brand__mark" src="/brand-mark.svg" alt="" width="39" height="39" />
              <span className="tl-brand__copy">
                <span className="tl-brand__name">Claim<span>Atlas</span></span>
                <span className="tl-brand__descriptor">Evidence intelligence workspace</span>
              </span>
            </button>

            {isLanding ? (
              <nav className="tl-main-nav" aria-label="Main navigation">
                <a href="#method">How it works</a>
                <a href="#capabilities">Capabilities</a>
                <a href="#workspace">Research desk</a>
              </nav>
            ) : (
              <div className="tl-context-label"><span className="tl-context-label__dot" /> Analysis workspace</div>
            )}

            <div className="tl-topbar__actions">
              <div className={`tl-engine-status ${connected ? "is-connected" : "is-offline"}`} title={connected ? "The API is responding" : error || "Checking the API connection"}>
                {connected ? <CheckCircle2 size={14} /> : <CircleDot size={14} />}
                <span>{connected ? "Service connected" : error ? "Service unavailable" : "Connecting"}</span>
              </div>
              <div className="tl-theme-switch" role="group" aria-label="Choose appearance">
                <button
                  type="button"
                  className={theme === "light" ? "is-active" : ""}
                  onClick={() => setTheme("light")}
                  aria-pressed={theme === "light"}
                  title="Use the light theme"
                >
                  <Sun size={14} /><span>Light</span>
                </button>
                <button
                  type="button"
                  className={theme === "dark" ? "is-active" : ""}
                  onClick={() => setTheme("dark")}
                  aria-pressed={theme === "dark"}
                  title="Use the dark theme"
                >
                  <Moon size={14} /><span>Dark</span>
                </button>
              </div>
              {isLanding ? (
                <a href="#workspace" className="tl-header-cta">Open research desk <ArrowRight size={15} /></a>
              ) : (
                <button type="button" onClick={reset} className="tl-header-cta tl-header-cta--button"><Plus size={15} /> New review</button>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" className="tl-main" tabIndex={-1}>
          {phase === "idle" && <LandingPage health={health} healthError={error} />}
          {(phase === "running" || phase === "error") && <ResearchProgress />}
          {phase === "done" && <DashboardPage />}
        </main>

        <footer className="tl-global-footer">
          <span>CLAIMATLAS · EVIDENCE INTELLIGENCE</span>
          <span>Findings are bounded by the material reviewed. Verify consequential details at their source.</span>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return <ResearchProvider><Shell /></ResearchProvider>;
}
