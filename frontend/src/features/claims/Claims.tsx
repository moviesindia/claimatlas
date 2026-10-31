import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, EVIDENCE_META, EVIDENCE_ORDER, EmptyState, EvidenceBadge, Quote, SourceLink, cx, fieldLabel, locationRef } from "../../components/ui";
import { useResearch } from "../../context/ResearchContext";
import type { EvidenceStatus } from "../../types/research";

export function Claims() {
  const { result: r, focusedClaim, focusClaim } = useResearch();
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<EvidenceStatus | "all">("all");
  const focusRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    if (focusedClaim) {
      setCategory("all");
      setStatus("all");
      focusRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [focusedClaim]);

  const sources = useMemo(() => Object.fromEntries((r?.sources ?? []).map((s) => [s.source_id, s])), [r]);
  if (!r) return null;
  if (!r.claims.length)
    return <EmptyState title="No claims extracted">No traceable claims could be extracted from the sources reviewed.</EmptyState>;

  const categories = Array.from(new Set(r.claims.map((c) => c.claim_category)));
  const shown = r.claims.filter((c) => (category === "all" || c.claim_category === category) && (status === "all" || c.evidence_status === status));

  return (
    <div className="space-y-4">
      <p className="max-w-3xl text-sm leading-6 text-ink-2">Each statement below is linked to the source passage from which it was extracted. Filter by topic or evidence status, then inspect the quotation and source location before relying on it.</p>
      <div className="flex flex-wrap items-center gap-3">
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by field"
          className="rounded-lg border border-ink/10 bg-paper-3 px-3 py-1.5 text-sm">
          <option value="all">All fields</option>
          {categories.map((c) => <option key={c} value={c}>{fieldLabel(c)}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as EvidenceStatus | "all")} aria-label="Filter by evidence status"
          className="rounded-lg border border-ink/10 bg-paper-3 px-3 py-1.5 text-sm">
          <option value="all">All evidence statuses</option>
          {EVIDENCE_ORDER.map((s) => <option key={s} value={s}>{EVIDENCE_META[s].label}</option>)}
        </select>
        <span className="text-sm text-ink-2">{shown.length} of {r.claims.length} claims</span>
      </div>
      <ul className="space-y-3">
        {shown.map((c) => (
          <li key={c.claim_id} ref={c.claim_id === focusedClaim ? focusRef : undefined} id={`claim-${c.claim_id}`}
            onClick={() => focusClaim(c.claim_id)}
            className={cx("rounded-xl border bg-paper-3 p-4", c.claim_id === focusedClaim ? "border-signal ring-1 ring-signal/50" : "border-ink/10")}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-ink-3">{c.claim_id}</span>
              <Badge tone="slate">{fieldLabel(c.claim_category)}</Badge>
              <EvidenceBadge s={c.evidence_status} />
              {c.is_uncertain && <Badge tone="amber">Source says unclear</Badge>}
              {c.extraction_method === "heuristic" && <Badge tone="slate" title="Rule-based sentence extraction (no LLM)">heuristic</Badge>}
              <span className="ml-auto text-xs text-ink-3">extraction confidence {Math.round(c.extraction_confidence * 100)}%</span>
            </div>
            <p className="mt-2 text-ink">{c.claim_text}</p>
            <div className="mt-1 flex flex-wrap gap-x-4 text-xs text-ink-2">
              <span>Subject: {c.subject}</span>
              <span>Value: <span className="text-ink">{c.value}</span>{c.unit ? ` (${c.unit})` : ""}</span>
              {c.relevant_period && <span>Period: {c.relevant_period}</span>}
              {c.scope && <span>Scope: {c.scope}</span>}
            </div>
            <div className="mt-3">
              <Quote text={c.supporting_quote} reference={
                <span className="flex flex-wrap items-center gap-2">
                  <SourceLink source={sources[c.source_id]} />
                  <span>{locationRef(c)}</span>
                  {c.start_offset != null && <span>chars {c.start_offset}–{c.end_offset}</span>}
                  <Badge tone={c.quote_match === "not_found" ? "amber" : "green"}>
                    {c.quote_match === "exact" ? "Exact quote verified" : c.quote_match === "normalized" ? "Quote verified (normalised)" : "Quote NOT found in source"}
                  </Badge>
                </span>
              } />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
