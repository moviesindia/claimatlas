import { Badge, Card, EmptyState, Quote, SourceLink, fieldLabel } from "../../components/ui";
import { useResearch } from "../../context/ResearchContext";

export function Conflicts() {
  const { result: r, setSection, focusClaim } = useResearch();
  if (!r) return null;
  const sources = Object.fromEntries(r.sources.map((s) => [s.source_id, s]));
  const claims = Object.fromEntries(r.claims.map((c) => [c.claim_id, c]));
  const open = (id: string) => { focusClaim(id); setSection("claims"); };

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-2">
        Possible conflicts are flagged only after checking that both claims share the same field, subject, unit/definition,
        period/academic cycle and scope. ClaimAtlas does not choose which source is authoritative.
      </p>
      {r.conflicts.length === 0 && (
        <EmptyState title="No possible conflicts detected">
          No contradictions were found among comparable claims in the sources reviewed. This does not prove the sources agree on everything.
        </EmptyState>
      )}
      {r.conflicts.map((k) => (
        <Card key={k.conflict_id}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-serif text-2xl leading-none text-signal">{k.label}</span>
            <span className="font-mono text-xs text-ink-3">{k.conflict_id}</span>
            <Badge>{fieldLabel(k.field)}</Badge>
            <Badge tone="slate">{k.conflict_type.replace(/_/g, " ")}</Badge>
            <Badge tone={k.detection_method === "llm" ? "violet" : "blue"}>{k.detection_method === "llm" ? "LLM-adjudicated" : "rule-based"}</Badge>
            <span className="ml-auto text-xs text-ink-2">confidence {Math.round(k.confidence * 100)}%</span>
          </div>
          <p className="mt-3 text-ink">{k.explanation}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {([[k.claim_a, k.source_a, k.quotation_a], [k.claim_b, k.source_b, k.quotation_b]] as const).map(([cid, sid, quote]) => (
              <div key={cid} className="min-w-0 space-y-2 rounded-xl border border-ink/10 p-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0 flex-1"><SourceLink source={sources[sid]} /></div>
                  <button className="shrink-0 whitespace-nowrap text-xs text-signal hover:underline" onClick={() => open(cid)}>{cid} →</button>
                </div>
                <Quote text={quote} reference={claims[cid] && [claims[cid].page_number && `page ${claims[cid].page_number}`, claims[cid].section && `§ ${claims[cid].section}`].filter(Boolean).join(" · ")} />
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">Scope checks</p>
              <ul className="mt-1 space-y-0.5 text-ink-2">
                {Object.entries(k.scope_checks).map(([a, b]) => <li key={a}><span className="capitalize text-ink-2">{a}:</span> {b}</li>)}
              </ul>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">Recommended verification</p>
              <p className="mt-1 text-ink-2">{k.recommended_verification}</p>
            </div>
          </div>
        </Card>
      ))}
      {r.scope_notes.length > 0 && (
        <Card title="Differences explained by scope — not flagged as conflicts">
          <ul className="space-y-2 text-sm">
            {r.scope_notes.map((n, i) => (
              <li key={i} className="flex flex-wrap gap-2 text-ink-2">
                <Badge>{fieldLabel(n.field)}</Badge>
                <button className="font-mono text-xs text-signal" onClick={() => open(n.claim_a)}>{n.claim_a}</button>
                <span className="text-ink-3">vs</span>
                <button className="font-mono text-xs text-signal" onClick={() => open(n.claim_b)}>{n.claim_b}</button>
                <span>{n.note}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
