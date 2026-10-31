import { ChevronDown, ExternalLink, FileText } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { CoverageStatus, EvidenceStatus, FreshnessStatus, Priority, Source, SourceType } from "../types/research";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function Card({ children, className, title, actions }: {
  children: ReactNode; className?: string; title?: ReactNode; actions?: ReactNode;
}) {
  return (
    <section className={cx("tl-card surface-panel", className)}>
      {(title || actions) && <header className="tl-card__header"><h3>{title}</h3>{actions}</header>}
      {children}
    </section>
  );
}

export function Badge({ children, tone = "slate", title }: { children: ReactNode; tone?: Tone; title?: string }) {
  return <span title={title} className={cx("tl-badge", `tl-badge--${tone}`)}>{children}</span>;
}

export type Tone = "slate" | "green" | "amber" | "red" | "blue" | "violet" | "cyan";
export const PRIORITY_TONE: Record<Priority, Tone> = { critical: "red", high: "amber", medium: "blue", low: "slate" };

export const EVIDENCE_META: Record<EvidenceStatus, { label: string; tone: Tone; color: string }> = {
  corroborated: { label: "Corroborated", tone: "green", color: "#23845F" },
  ai_inferred: { label: "AI-inferred", tone: "violet", color: "#7560C7" },
  unsupported: { label: "Unsupported", tone: "amber", color: "#B37A21" },
  directly_supported: { label: "Directly supported", tone: "blue", color: "#3D70BF" },
  conflicting: { label: "Conflicting", tone: "red", color: "#C4555E" },
  partially_supported: { label: "Partially supported", tone: "cyan", color: "#278A9B" },
};
export const EVIDENCE_ORDER = Object.keys(EVIDENCE_META) as EvidenceStatus[];

export const COVERAGE_META: Record<CoverageStatus, { label: string; tone: Tone }> = {
  found: { label: "Found", tone: "green" },
  partially_found: { label: "Partially found", tone: "cyan" },
  not_found: { label: "Not found in sources reviewed", tone: "amber" },
  conflicting: { label: "Conflicting", tone: "red" },
  unable_to_determine: { label: "Unable to determine", tone: "slate" },
};

export const FRESHNESS_META: Record<FreshnessStatus, { label: string; tone: Tone }> = {
  current: { label: "Current (per available dates)", tone: "green" },
  potentially_outdated: { label: "Potentially outdated", tone: "amber" },
  undated: { label: "Undated", tone: "slate" },
  unknown: { label: "Freshness unknown", tone: "slate" },
  conflicting_dates: { label: "Conflicting dates", tone: "red" },
};

export const SOURCE_TYPE_META: Record<SourceType, { label: string; tone: Tone }> = {
  official_primary: { label: "Official / primary", tone: "green" },
  secondary_reporting: { label: "Secondary reporting", tone: "blue" },
  research_document: { label: "Research document", tone: "violet" },
  user_provided: { label: "User-provided", tone: "cyan" },
  other_web: { label: "Other web", tone: "slate" },
};

export function PriorityBadge({ p }: { p: Priority }) {
  return <Badge tone={PRIORITY_TONE[p]}>{p[0].toUpperCase() + p.slice(1)} priority</Badge>;
}

export function EvidenceBadge({ s }: { s: EvidenceStatus }) {
  return <Badge tone={EVIDENCE_META[s].tone}>{EVIDENCE_META[s].label}</Badge>;
}

export function SourceLink({ source, compact = false }: { source?: Source; compact?: boolean }) {
  if (!source) return null;
  const label = compact ? source.source_id : `${source.source_id} · ${source.title}`;
  if (source.url) return <a href={source.url} target="_blank" rel="noopener noreferrer" title={source.url} className="tl-source-link"><span>{label}</span><ExternalLink size={13}/></a>;
  return <span className="tl-source-link tl-source-link--muted" title={source.filename ?? undefined}><FileText size={13}/><span>{label}</span></span>;
}

export function Quote({ text, reference }: { text: string; reference?: ReactNode }) {
  return <figure className="tl-quote"><blockquote>“{text}”</blockquote>{reference && <figcaption>{reference}</figcaption>}</figure>;
}

export function Expandable({ summary, children, defaultOpen = false }: { summary: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="tl-expandable">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span>{summary}</span><ChevronDown className={cx("tl-expandable__chevron", open && "is-open")} size={16}/>
      </button>
      {open && <div className="tl-expandable__body">{children}</div>}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="tl-empty-state"><span className="tl-empty-state__mark"><FileText size={20}/></span><p>{title}</p>{children && <div>{children}</div>}</div>;
}

export function ScoreBar({ value, color = "#526FCB" }: { value: number; color?: string }) {
  return <div className="tl-score-track"><div style={{ width: `${Math.max(0, Math.min(100, Math.round(value * 100)))}%`, background: color }}/></div>;
}

export function fieldLabel(key: string) {
  return key.replace(/_/g, " ").replace(/^\w/, (character) => character.toUpperCase());
}

export function locationRef(c: { source_id: string; page_number: number | null; section: string | null }) {
  return [c.source_id, c.page_number ? `page ${c.page_number}` : null, c.section ? `§ ${c.section}` : null].filter(Boolean).join(" · ");
}
