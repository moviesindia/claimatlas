import { Badge, Card, EmptyState, FRESHNESS_META, SourceLink } from "../../components/ui";
import { useResearch } from "../../context/ResearchContext";

export function Freshness() {
  const { result: r } = useResearch();
  if (!r) return null;
  const sources = Object.fromEntries(r.sources.map((s) => [s.source_id, s]));
  const dated = r.sources.filter((s) => s.publication_date && !Number.isNaN(Date.parse(s.publication_date)))
    .sort((a, b) => Date.parse(a.publication_date!) - Date.parse(b.publication_date!));
  const unplacedCount = r.sources.length - dated.length;
  return (
    <div className="space-y-5">
      <Card title="Publication date sequence">
        <p className="mb-5 text-sm text-ink-2">This sequence uses publication dates explicitly recorded in source metadata. Items without a usable date are kept outside the sequence; the date a page was retrieved is not substituted.</p>
        {dated.length ? <div className="tl-date-scroll">
          <div className="tl-date-track" />
          <div className="tl-date-items">
            {dated.map((source) => {
              const freshness = r.source_freshness.find((f) => f.source_id === source.source_id)?.status ?? "unknown";
              return <article key={source.source_id} className="tl-date-item">
                <span className="tl-date-item__marker" />
                <time className="tl-date-item__date" dateTime={source.publication_date!}>{source.publication_date}</time>
                <strong title={source.title}>{source.title}</strong>
                <small>{source.academic_cycle ?? source.publisher ?? source.source_id}</small>
                <Badge tone={FRESHNESS_META[freshness].tone}>{FRESHNESS_META[freshness].label}</Badge>
              </article>;
            })}
          </div>
        </div> : <EmptyState title="No usable publication dates">None of the reviewed sources contained a parseable publication date. The table below still shows the date status recorded for each source.</EmptyState>}
        {unplacedCount > 0 && <p className="tl-date-note">{unplacedCount} source(s) are not placed on the sequence because a publication date was not available in a usable form. Open each source record to distinguish an explicitly unstated date from unavailable or invalid metadata.</p>}
      </Card>
      <Card title="Date assessment by source">
        <p className="mb-3 text-sm text-ink-2">
          {r.domain === "scholarship"
            ? "For scholarship material, the review checks stated academic cycles and deadline context."
            : "For news material, age alone is not treated as proof that a report is obsolete; newer reporting on the same subject is considered."}
          {" "}Publication dates are not inferred.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
              <tr><th className="py-2 pr-3">Source</th><th className="pr-3">Published</th><th className="pr-3">Cycle</th><th className="pr-3">Assessment</th><th>Reason</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {r.source_freshness.map((f) => {
                const s = sources[f.source_id];
                return (
                  <tr key={f.source_id} className="align-top">
                    <td className="py-2 pr-3"><SourceLink source={s} compact /></td>
                    <td className="pr-3 text-ink-2">{s?.publication_date ?? (s?.date_status === "not_stated" ? "Undated" : "Unknown")}</td>
                    <td className="pr-3 text-ink-2">{s?.academic_cycle ?? "—"}</td>
                    <td className="pr-3"><Badge tone={FRESHNESS_META[f.status].tone}>{FRESHNESS_META[f.status].label}</Badge></td>
                    <td className="text-ink-2">{f.reason}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title={`Items requiring date review (${r.freshness_warnings.length})`}>
        {r.freshness_warnings.length === 0 ? (
          <EmptyState title="No date-related warnings were returned">The available date evidence did not trigger an outdated-information warning.</EmptyState>
        ) : (
          <ul className="space-y-3">
            {r.freshness_warnings.map((w) => (
              <li key={w.warning_id} className="rounded-xl border border-ink/10 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-ink-3">{w.warning_id}</span>
                  <Badge tone={FRESHNESS_META[w.status].tone}>{FRESHNESS_META[w.status].label}</Badge>
                  {w.source_id && <SourceLink source={sources[w.source_id]} compact />}
                  {w.claim_id && <Badge>{w.claim_id}</Badge>}
                </div>
                <p className="mt-2 text-sm text-ink">{w.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
