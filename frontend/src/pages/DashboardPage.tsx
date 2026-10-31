import type { ReactNode } from "react";
import {
  Activity, AlertTriangle, BarChart3, BookOpen, ClipboardCheck,
  Clock3, FileDown, FileText, GitCompare, LayoutDashboard,
  Network, Radar, RotateCcw, ShieldCheck,
} from "lucide-react";
import { Badge, cx } from "../components/ui";
import { useResearch, type Section } from "../context/ResearchContext";
import { Checklist } from "../features/checklist/Checklist";
import { Claims } from "../features/claims/Claims";
import { Conflicts } from "../features/conflicts/Conflicts";
import { CoverageMatrix } from "../features/coverage/CoverageMatrix";
import { EvidenceBreakdown } from "../features/evidence/EvidenceBreakdown";
import { ExportReport } from "../features/export/ExportReport";
import { Freshness } from "../features/freshness/Freshness";
import { Gaps } from "../features/gaps/Gaps";
import { ClaimGraph } from "../features/graph/ClaimGraph";
import { Overview } from "../features/overview/Overview";
import { Sources } from "../features/sources/Sources";

type Result = NonNullable<ReturnType<typeof useResearch>["result"]>;
type NavItem = { id: Section; label: string; description: string; group: string; icon: typeof LayoutDashboard; count?: (result: Result) => number; alert?: (result: Result) => boolean };

const NAV: NavItem[] = [
  { id: "overview", label: "Review summary", description: "A concise view of the findings", group: "Your review", icon: LayoutDashboard },
  { id: "sources", label: "Source library", description: "Material included in this review", group: "Evidence", icon: BookOpen, count: (r) => r.sources.length },
  { id: "claims", label: "Extracted statements", description: "Claims and their supporting passages", group: "Evidence", icon: FileText, count: (r) => r.claims.length },
  { id: "conflicts", label: "Differences to resolve", description: "Statements that may not align", group: "Evidence", icon: GitCompare, count: (r) => r.conflicts.length, alert: (r) => r.conflicts.length > 0 },
  { id: "gaps", label: "Missing information", description: "Expected details not located", group: "Evidence", icon: AlertTriangle, count: (r) => r.information_gaps.length, alert: (r) => r.information_gaps.length > 0 },
  { id: "freshness", label: "Source dates", description: "Publication and freshness signals", group: "Evidence", icon: Clock3, count: (r) => r.freshness_warnings.length },
  { id: "coverage", label: "Coverage by topic", description: "Which areas have been addressed", group: "Analysis tools", icon: Radar },
  { id: "graph", label: "Evidence relationships", description: "Explore source-to-claim connections", group: "Analysis tools", icon: Network },
  { id: "evidence", label: "Evidence quality", description: "How claims are supported", group: "Analysis tools", icon: BarChart3 },
  { id: "checklist", label: "Follow-up plan", description: "Checks to complete next", group: "Next steps", icon: ClipboardCheck, count: (r) => r.verification_checklist.length },
  { id: "export", label: "Export review", description: "Download the review record", group: "Next steps", icon: FileDown },
];

const VIEWS: Record<Section, ReactNode> = {
  overview: <Overview />, sources: <Sources />, claims: <Claims />, conflicts: <Conflicts />, gaps: <Gaps />,
  freshness: <Freshness />, coverage: <CoverageMatrix />, graph: <ClaimGraph />, evidence: <EvidenceBreakdown />,
  checklist: <Checklist />, export: <ExportReport />,
};

export function DashboardPage() {
  const { result: r, section, setSection, reset } = useResearch();
  if (!r) return null;
  const current = NAV.find((item) => item.id === section) ?? NAV[0];
  const groups = Array.from(new Set(NAV.map((item) => item.group)));
  const statusLabel = r.status === "success" ? "Review complete" : r.status === "partial" ? "Partial review" : "Review needs attention";
  const modeLabel = r.mode === "live" ? "AI-assisted analysis" : r.mode === "demo" ? "Fictional sample" : "Rules-based analysis";

  return (
    <div className="tl-dashboard-layout">
      <aside className="tl-sidebar">
        <div className="tl-sidebar__review">
          <div className="tl-sidebar__label"><span>ACTIVE REVIEW</span><Activity size={14}/></div>
          <strong title={r.topic}>{r.topic}</strong>
          <div className="tl-sidebar__tags">
            <Badge tone={r.domain === "news" ? "blue" : "violet"}>{r.domain === "news" ? "News" : "Scholarship"}</Badge>
            <Badge tone={r.status === "success" ? "green" : r.status === "partial" ? "amber" : "red"}>{r.status}</Badge>
          </div>
          <span className="tl-sidebar__id">{r.research_id}</span>
        </div>

        <nav className="tl-sidebar__nav" aria-label="Review sections">
          {groups.map((group) => (
            <div className="tl-nav-group" key={group}>
              <p className="tl-nav-group__title">{group}</p>
              {NAV.filter((item) => item.group === group).map(({ id, label, description, count, alert, icon: Icon }) => {
                const active = section === id;
                const total = count?.(r);
                return (
                  <button key={id} type="button" onClick={() => setSection(id)} aria-current={active ? "page" : undefined} title={description} className={cx("tl-nav-item", active && "is-active")}>
                    <Icon size={17}/><span>{label}</span>
                    {typeof total === "number" && <small className={alert?.(r) ? "has-alert" : ""}>{total}</small>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="tl-sidebar__bottom">
          <button type="button" onClick={reset} className="tl-new-review"><RotateCcw size={15}/> Start another review</button>
          <div className="tl-session-note"><ShieldCheck size={14}/><span>This review is kept in the current browser session. Export it before refreshing or closing the tab.</span></div>
        </div>
      </aside>

      <main className="tl-dashboard-main">
        <header className="tl-report-header">
          <div className="tl-report-header__top">
            <div className="tl-breadcrumb"><span>Workspace</span><span>/</span><strong>{current.label}</strong></div>
            <div className="tl-report-meta"><span className="tl-report-meta__status"><i className={r.status === "success" ? "is-good" : r.status === "partial" ? "is-warn" : "is-bad"}/>{statusLabel}</span><span>{new Date(r.created_at).toLocaleString()}</span></div>
          </div>
          <div className="tl-report-header__main">
            <div className="tl-report-title"><span className="tl-overline">{r.domain === "news" ? "NEWS REVIEW" : "SCHOLARSHIP REVIEW"} · {current.description}</span><h1>{r.topic}</h1></div>
            <div className="tl-report-mode"><span>ANALYSIS MODE</span><strong>{modeLabel}</strong><small>{r.mode === "live" ? "Configured language model" : r.mode === "demo" ? "Pre-labelled example material" : "Deterministic fallback"}</small></div>
          </div>
          {r.mode !== "live" && <div className="tl-mode-notice"><span><AlertTriangle size={15}/></span><p>{r.mode_explanation}</p></div>}
          {r.status === "failed" && <div role="alert" className="tl-error-notice"><strong>No source material could be analysed.</strong> {r.errors.map((item) => item.message).join(" ")}</div>}
        </header>
        <div className="tl-view-heading"><div><span className="tl-overline">REVIEW SECTION</span><h2>{current.label}</h2><p>{current.description}</p></div><div className="tl-view-heading__count">{r.sources.length} source{r.sources.length === 1 ? "" : "s"} reviewed</div></div>
        <div className="tl-dashboard-content">{VIEWS[section]}</div>
      </main>
    </div>
  );
}
