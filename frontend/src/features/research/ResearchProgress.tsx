import { AlertTriangle, CheckCircle2, CircleDashed, Loader2, MinusCircle, XCircle, ArrowLeft, Activity } from "lucide-react";
import { Card, cx } from "../../components/ui";
import { useResearch } from "../../context/ResearchContext";
import type { ProgressEvent } from "../../types/research";

export const STAGES: { id: string; label: string; detail: string }[] = [
  { id: "planning", label: "Plan the review", detail: "Define the source and question scope" },
  { id: "queries", label: "Prepare search queries", detail: "Identify useful discovery routes" },
  { id: "collecting", label: "Collect source material", detail: "Retrieve matching pages and documents" },
  { id: "extracting_web", label: "Read web pages", detail: "Extract text from available pages" },
  { id: "processing_pdfs", label: "Process PDF files", detail: "Read supported uploaded documents" },
  { id: "metadata", label: "Record source details", detail: "Capture dates and publication metadata" },
  { id: "claims", label: "Extract statements", detail: "Identify claims and their source passages" },
  { id: "conflicts", label: "Compare statements", detail: "Look for possible inconsistencies" },
  { id: "gaps", label: "Check expected details", detail: "Locate unanswered fields" },
  { id: "freshness", label: "Review source dates", detail: "Flag older or unavailable date information" },
  { id: "evidence", label: "Assess evidence links", detail: "Classify support in the material reviewed" },
  { id: "coverage", label: "Map topic coverage", detail: "Build the coverage view" },
  { id: "graph", label: "Connect related material", detail: "Build source, claim and gap relationships" },
  { id: "checklist", label: "Prepare follow-up checks", detail: "Prioritise outstanding verification" },
  { id: "completeness", label: "Calculate review coverage", detail: "Apply the published scoring rules" },
  { id: "report", label: "Prepare the review record", detail: "Assemble findings and limitations" },
];

type StageState = "pending" | ProgressEvent["status"];
export function stageStates(events: ProgressEvent[]): Record<string, { state: StageState; message: string }> {
  const output: Record<string, { state: StageState; message: string }> = {};
  for (const stage of STAGES) output[stage.id] = { state: "pending", message: "" };
  for (const event of events) {
    const previous = output[event.stage];
    if (previous) output[event.stage] = { state: event.status, message: event.message || previous.message };
  }
  return output;
}

const ICONS: Record<StageState, JSX.Element> = {
  pending: <CircleDashed size={16}/>,
  started: <Loader2 size={16} className="tl-stage-icon is-running"/>,
  completed: <CheckCircle2 size={16}/>,
  skipped: <MinusCircle size={16}/>,
  warning: <AlertTriangle size={16}/>,
  failed: <XCircle size={16}/>,
};

export function ResearchProgress() {
  const { progress, input, cancel, phase, error, reset } = useResearch();
  const states = stageStates(progress);
  const completed = STAGES.filter((stage) => ["completed", "skipped", "warning", "failed"].includes(states[stage.id].state)).length;
  const percentage = Math.round((completed / STAGES.length) * 100);
  const active = STAGES.find((stage) => states[stage.id].state === "started");

  return (
    <div className="tl-progress-page">
      <div className="tl-progress-intro"><span className="tl-overline">SOURCE REVIEW IN PROGRESS</span><h1>Building the evidence record.</h1><p>ClaimAtlas is organising the submitted material in stages. The activity below reflects status events received from the analysis service.</p></div>
      <Card className="tl-progress-card">
        <div className="tl-progress-summary">
          <div><span className="tl-progress-label">CURRENT REVIEW</span><h2>{input?.topic}</h2><div className="tl-progress-tags"><span>{input?.domain === "news" ? "News review" : "Scholarship review"}</span>{input?.demo_scenario && <span>Fictional sample</span>}</div></div>
          {phase === "running" && <button type="button" className="tl-cancel-button" onClick={cancel}>Cancel review</button>}
        </div>
        <div className="tl-progress-meter"><div style={{ width: `${percentage}%` }} /></div>
        <div className="tl-progress-meter-meta"><span>{active ? `Now: ${active.label}` : phase === "error" ? "Review stopped" : "Processing source material"}</span><strong>{completed} of {STAGES.length} stages</strong></div>
      </Card>

      {phase === "error" && <div className="tl-progress-error" role="alert"><div><XCircle size={19}/><strong>The review could not be completed.</strong></div><p>{error}</p><button type="button" onClick={reset}><ArrowLeft size={14}/> Return to research desk</button></div>}

      <Card title={<span className="tl-progress-card-title"><Activity size={14}/> Processing activity</span>} className="tl-stage-card">
        <ol className="tl-stage-list">
          {STAGES.map((stage, index) => {
            const current = states[stage.id];
            return <li key={stage.id} className={cx("tl-stage", `is-${current.state}`)} data-testid={`stage-${stage.id}`} data-state={current.state}>
              <span className="tl-stage__icon">{ICONS[current.state]}</span>
              <span className="tl-stage__text"><strong>{stage.label}</strong><small>{current.message || stage.detail}</small></span>
              <span className="tl-stage__index">{String(index + 1).padStart(2, "0")}</span>
            </li>;
          })}
        </ol>
      </Card>
      <p className="tl-progress-footnote">No synthetic progress is shown. A stage changes state only when the analysis service reports an event.</p>
    </div>
  );
}
