import { Search, ShieldAlert, CheckCircle2, HelpCircle, AlertTriangle } from "lucide-react";
import { Badge, COVERAGE_META, Card, EmptyState, PriorityBadge } from "../../components/ui";
import { useResearch } from "../../context/ResearchContext";

export function Gaps() {
  const { result: r, focusClaim, setSection } = useResearch();
  if (!r) return null;
  const rows = r.coverage_matrix.rows;
  const counts = [
    { key: "found", label: "Located", value: rows.filter((x) => x.overall === "found").length, color: "#2f9870", icon: CheckCircle2 },
    { key: "partial", label: "Partial", value: rows.filter((x) => x.overall === "partially_found").length, color: "#368ca2", icon: HelpCircle },
    { key: "conflict", label: "Inconsistent", value: rows.filter((x) => x.overall === "conflicting").length, color: "#c45b63", icon: AlertTriangle },
    { key: "missing", label: "Not located", value: rows.filter((x) => x.overall === "not_found").length, color: "#bd8738", icon: ShieldAlert },
    { key: "unknown", label: "Undetermined", value: rows.filter((x) => x.overall === "unable_to_determine").length, color: "#8491a3", icon: HelpCircle },
  ];
  const total = Math.max(rows.length, 1);
  let cursor = 0;
  const gradient = counts.map((item) => {
    const start = cursor; cursor += item.value / total * 100;
    return `${item.color} ${start}% ${cursor}%`;
  }).join(", ") || "var(--muted-bg) 0 100%";
  const located = rows.filter((x) => x.overall === "found").length;

  return (
    <div className="space-y-4">
      <Card title="Coverage at a glance" className="overflow-hidden">
        <div className="tl-gap-summary">
          <div className="tl-gap-donut" style={{ background: `conic-gradient(${gradient})` }} role="img" aria-label={`${located} of ${rows.length} expected information fields were located`}>
            <div className="tl-gap-donut__center">
              <strong>{located}<span>/{rows.length}</span></strong>
              <small>fields located</small>
            </div>
          </div>
          <div className="tl-gap-summary__detail">
            <p>Each template defines the information normally needed for this type of review. This view records what the collected material did and did not cover. It is a guide to source coverage, not a verdict on the topic itself.</p>
            <div className="tl-gap-counts">
              {counts.map((item) => { const Icon = item.icon; return (
                <div className="tl-gap-count" key={item.key}>
                  <span><Icon size={13} style={{ color: item.color }}/>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ); })}
            </div>
          </div>
        </div>
      </Card>

      <div className="tl-context-note">
        <strong>How to read this view</strong>
        <p>Coverage is measured against the {r.domain === "news" ? "News" : "Scholarship"} review template. “Not located” means the detail was not found in the sources successfully reviewed; it does not prove that the information does not exist.</p>
      </div>

      {r.information_gaps.length === 0 ? <EmptyState title="No potential gaps were returned">All expected fields were located in the material reviewed. Check the source records and evidence classifications before treating the review as complete.</EmptyState> : r.information_gaps.map((g) => (
        <Card key={g.gap_id}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-ink-3">{g.gap_id}</span>
            <span className="font-semibold text-ink">{g.field_label}</span>
            <Badge tone={COVERAGE_META[g.coverage_status].tone}>{COVERAGE_META[g.coverage_status].label}</Badge>
            <PriorityBadge p={g.priority} />
            <span className="ml-auto text-xs text-ink-2">signal confidence {Math.round(g.confidence * 100)}%</span>
          </div>
          <p className="mt-3 text-ink">{g.explanation}</p>
          <p className="mt-2 text-sm text-ink-2"><span className="font-medium text-ink-2">Why this matters:</span> {g.why_it_matters}</p>
          <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">Suggested verification</p>
              <p className="mt-1 text-ink-2">{g.recommended_verification}</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">Search to continue</p>
              <a className="mt-1 inline-flex items-start gap-1 text-signal hover:underline" target="_blank" rel="noopener noreferrer"
                href={`https://www.google.com/search?q=${encodeURIComponent(g.suggested_search)}`}>
                <Search className="mt-0.5 h-3 w-3 shrink-0" />{g.suggested_search}
              </a>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-2">
            Sources checked: {g.sources_checked.length ? g.sources_checked.map((s) => <Badge key={s}>{s}</Badge>) : "none recorded"}
            {g.related_claims.length > 0 && <>· Related statements: {g.related_claims.map((c) => (
              <button key={c} className="font-mono text-signal hover:underline" onClick={() => { focusClaim(c); setSection("claims"); }}>{c}</button>
            ))}</>}
          </div>
        </Card>
      ))}
    </div>
  );
}
