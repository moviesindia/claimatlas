import { CheckSquare, Square } from "lucide-react";
import { Badge, Card, EmptyState, PriorityBadge, cx } from "../../components/ui";
import { useResearch } from "../../context/ResearchContext";
import type { Priority } from "../../types/research";

const ORDER: Priority[] = ["critical", "high", "medium", "low"];

export function Checklist() {
  const { result: r, checklistDone, toggleTask } = useResearch();
  if (!r) return null;
  const items = r.verification_checklist;
  if (!items.length) return <EmptyState title="Nothing to verify">No gaps, conflicts or freshness issues were detected.</EmptyState>;
  const done = items.filter((i) => checklistDone[i.task_id]).length;

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-2">
            Prioritised next steps derived from detected gaps, possible conflicts, freshness warnings and unsupported evidence.
            Completion state lives only in this browser tab.
          </p>
          <span className="text-sm font-semibold text-ink" data-testid="checklist-progress">{done} / {items.length} done</span>
        </div>
      </Card>
      {ORDER.map((p) => {
        const group = items.filter((i) => i.priority === p);
        if (!group.length) return null;
        return (
          <section key={p} className="space-y-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-2"><PriorityBadge p={p} /> {group.length} task(s)</h3>
            {group.map((t) => {
              const isDone = !!checklistDone[t.task_id];
              return (
                <div key={t.task_id} className={cx("flex gap-3 rounded-xl border border-ink/10 bg-paper-3 p-4", isDone && "opacity-60")}>
                  <button onClick={() => toggleTask(t.task_id)} aria-pressed={isDone} aria-label={`Mark ${t.task_id} ${isDone ? "not done" : "done"}`} className="mt-0.5 text-signal">
                    {isDone ? <CheckSquare className="h-5 w-5" /> : <Square className="h-5 w-5" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-ink-3">{t.task_id}</span>
                      <span className={cx("font-medium text-ink", isDone && "line-through")}>{t.task}</span>
                      {t.related_conflict_id && <Badge tone="red">{t.related_conflict_id}</Badge>}
                      {t.related_gap_id && <Badge tone="amber">{t.related_gap_id}</Badge>}
                      {t.related_claim_id && <Badge>{t.related_claim_id}</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-ink-2">{t.reason}</p>
                    <p className="mt-2 text-sm text-ink-2"><span className="text-ink-2">Action:</span> {t.suggested_action}</p>
                    <p className="text-sm text-ink-2"><span className="text-ink-2">Where:</span> {t.suggested_source}</p>
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
