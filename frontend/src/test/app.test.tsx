// Uses a DEMO fixture (fictional sources) generated from the backend's labelled demo scenario.
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ResearchProvider } from "../context/ResearchContext";
import App from "../App";
import { DashboardPage } from "../pages/DashboardPage";
import { LandingPage } from "../pages/LandingPage";
import { ResearchProgress, stageStates } from "../features/research/ResearchProgress";
import { useResearch } from "../context/ResearchContext";
import { parseSseChunk } from "../services/api";
import type { HealthInfo, ProgressEvent, ResearchResponse } from "../types/research";
import demo from "./fixtures/demo-scholarship.json";

const DEMO = demo as unknown as ResearchResponse;
const HEALTH: HealthInfo = {
  status: "ok", llm: { provider: "xai-grok", configured: false, model: null }, search: { provider: "none", configured: false },
  mode: "heuristic", limits: { max_sources: 10, max_pdf_size_mb: 15, max_pdf_files: 5 },
};

function ev(stage: string, status: ProgressEvent["status"], message = ""): ProgressEvent {
  return { stage, label: stage, status, message, detail: {} };
}

type Runner = NonNullable<Parameters<typeof ResearchProvider>[0]["runner"]>;

function Harness({ health = HEALTH }: { health?: HealthInfo }) {
  const { phase } = useResearch();
  if (phase === "idle") return <LandingPage health={health} healthError={null} />;
  if (phase === "done") return <DashboardPage />;
  return <ResearchProgress />;
}

function renderWith(runner: Runner) {
  return render(<ResearchProvider runner={runner}><Harness /></ResearchProvider>);
}

beforeAll(() => {
  // React Flow needs ResizeObserver in jsdom
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
});

describe("SSE parsing", () => {
  it("splits complete events and keeps the remainder", () => {
    const { events, rest } = parseSseChunk('event: progress\ndata: {"a":1}\n\n: keep-alive\n\nevent: result\ndata: {"b"');
    expect(events).toEqual([{ event: "progress", data: '{"a":1}' }]);
    expect(rest).toBe('event: result\ndata: {"b"');
  });
});

describe("progress", () => {
  it("derives stage state only from backend events", () => {
    const s = stageStates([ev("planning", "started"), ev("planning", "completed", "10 fields"), ev("claims", "failed", "boom")]);
    expect(s.planning).toEqual({ state: "completed", message: "10 fields" });
    expect(s.claims.state).toBe("failed");
    expect(s.report.state).toBe("pending");
  });
});

describe("research flow", () => {
  it("validates that some input is provided", () => {
    renderWith(vi.fn());
    fireEvent.change(screen.getByPlaceholderText(/state merit scholarship/i), { target: { value: "Some scholarship" } });
    fireEvent.click(screen.getByRole("button", { name: /Run source review/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/Add at least one URL or PDF/);
  });

  it("rejects invalid URLs", () => {
    renderWith(vi.fn());
    fireEvent.change(screen.getByLabelText("Source URL"), { target: { value: "javascript:alert(1)" } });
    fireEvent.click(screen.getByLabelText("Add source address"));
    expect(screen.getByRole("alert")).toHaveTextContent(/valid http\(s\) URLs/);
  });

  it("shows real progress, then the dashboard with actual results", async () => {
    let finish!: (r: ResearchResponse) => void;
    const runner: Runner = vi.fn((_input, _files, { onProgress }) => {
      onProgress(ev("planning", "completed", "10 expected information fields"));
      onProgress(ev("collecting", "started"));
      return new Promise<ResearchResponse>((res) => { finish = res; });
    });
    renderWith(runner);
    fireEvent.click(screen.getByRole("button", { name: /Scholarship application review/i }));
    expect(await screen.findByText("10 expected information fields")).toBeInTheDocument();
    expect(screen.getByTestId("stage-collecting")).toHaveAttribute("data-state", "started");
    expect(screen.getByTestId("stage-report")).toHaveAttribute("data-state", "pending");
    expect((runner as ReturnType<typeof vi.fn>).mock.calls[0][0]).toMatchObject({ demo_scenario: "scholarship", automatic_search: false });

    await act(async () => finish(DEMO));
    expect(await screen.findByText(DEMO.topic)).toBeInTheDocument();
    expect(screen.getByTestId("completeness-score")).toHaveTextContent(String(DEMO.research_completeness.score));
    expect(screen.getByText(/DEMO: analysing clearly labelled fictional fixture sources/)).toBeInTheDocument();
  });

  it("shows the actual failure message", async () => {
    renderWith(vi.fn().mockRejectedValue(new Error("Grok rate limit reached (HTTP 429)")));
    fireEvent.click(screen.getByRole("button", { name: /Developing story review/i }));
    expect(await screen.findByText(/review could not be completed/)).toBeInTheDocument();
    expect(screen.getByText(/Grok rate limit reached/)).toBeInTheDocument();
  });
});

describe("dashboard", () => {
  async function openDashboard() {
    renderWith(vi.fn().mockResolvedValue(DEMO));
    fireEvent.click(screen.getByRole("button", { name: /Scholarship application review/i }));
    await screen.findByText(DEMO.topic);
  }

  it("renders conflicts with both quotations", async () => {
    await openDashboard();
    fireEvent.click(screen.getByRole("button", { name: /Differences to resolve/ }));
    const k = DEMO.conflicts[0];
    expect(screen.getByText(k.explanation)).toBeInTheDocument();
    expect(screen.getAllByText(`“${k.quotation_a}”`).length).toBeGreaterThan(0);
  });

  it("coverage matrix rows open their evidence", async () => {
    await openDashboard();
    fireEvent.click(screen.getByRole("button", { name: /Coverage by topic/ }));
    const row = screen.getByTestId("coverage-row-renewal_requirements");
    fireEvent.click(row);
    const gap = DEMO.information_gaps.find((g) => g.expected_field === "renewal_requirements")!;
    expect(screen.getByText(gap.explanation)).toBeInTheDocument();
  });

  it("checklist completion is tracked in session state only", async () => {
    await openDashboard();
    fireEvent.click(screen.getByRole("button", { name: /Follow-up plan/ }));
    const total = DEMO.verification_checklist.length;
    expect(screen.getByTestId("checklist-progress")).toHaveTextContent(`0 / ${total} done`);
    fireEvent.click(screen.getByLabelText("Mark T1 done"));
    expect(screen.getByTestId("checklist-progress")).toHaveTextContent(`1 / ${total} done`);
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it("evidence breakdown shows the five components", async () => {
    await openDashboard();
    fireEvent.click(screen.getByRole("button", { name: /Evidence quality/ }));
    const panel = screen.getByTestId("evidence-breakdown");
    for (const name of ["authority", "relevance", "freshness", "directness", "corroboration"])
      expect(within(panel).getByText(name)).toBeInTheDocument();
  });

  it("claim graph renders", async () => {
    await openDashboard();
    fireEvent.click(screen.getByRole("button", { name: /Evidence relationships/ }));
    expect(screen.getByTestId("claim-graph")).toBeInTheDocument();
  });
});

describe("temporary browser state", () => {
  it("a refresh (fresh mount) starts empty — only the appearance preference is persisted", async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const first = render(<App />);
    expect(await screen.findByText(/Create an evidence map/)).toBeInTheDocument();
    first.unmount();
    render(<App />);
    await waitFor(() => expect(screen.getByText(/Create an evidence map/)).toBeInTheDocument());
    expect(screen.queryByText(DEMO.topic)).not.toBeInTheDocument();
    expect(window.localStorage.getItem("claimatlas-theme")).toBe("dark");
    expect(window.sessionStorage.length).toBe(0);
    vi.unstubAllGlobals();
  });

  it("offers explicit light and dark appearance choices", async () => {
    window.localStorage.clear();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<App />);
    const appearance = screen.getByRole("group", { name: "Choose appearance" });
    const light = within(appearance).getByRole("button", { name: "Light" });
    const dark = within(appearance).getByRole("button", { name: "Dark" });
    expect(dark).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(light);
    expect(light).toHaveAttribute("aria-pressed", "true");
    expect(dark).toHaveAttribute("aria-pressed", "false");
    expect(document.querySelector(".app-root")).toHaveAttribute("data-theme", "light");
    fireEvent.click(dark);
    expect(dark).toHaveAttribute("aria-pressed", "true");
    expect(light).toHaveAttribute("aria-pressed", "false");
    expect(document.querySelector(".app-root")).toHaveAttribute("data-theme", "dark");
    await waitFor(() => expect(window.localStorage.getItem("claimatlas-theme")).toBe("dark"));
    vi.unstubAllGlobals();
  });
});
