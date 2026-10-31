import { Background, Controls, MarkerType, ReactFlow, type Edge, type Node } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useMemo, useState } from "react";
import { SpatialGraph } from "./SpatialGraph";
import { Badge, Card, EVIDENCE_META, EmptyState, Quote, fieldLabel } from "../../components/ui";
import { useResearch } from "../../context/ResearchContext";
import type { EvidenceStatus, GraphEdge, GraphNode, ResearchResponse } from "../../types/research";

type Relation = GraphEdge["relation"];
const RELATIONS: Record<Relation, { label: string; color: string; dash?: string; animated?: boolean }> = {
  states: { label: "Source states claim", color: "#57D8EB" },
  corroborates: { label: "Corroborates", color: "#43C99B" },
  conflicts_with: { label: "Possible conflict", color: "#FA7889", dash: "6 4", animated: true },
  missing_evidence: { label: "Missing evidence", color: "#F3B95F", dash: "2 4" },
};

const COL_X = { source: 0, claim: 340, gap: 760 };
const ROW_H = 74;

/** "related" = claims that corroborate, conflict or lack evidence; "all"; or a single field key. */
export type GraphFocus = "related" | "all" | string;

/** Deterministic layered layout: sources | claims grouped by field | gaps. Exported for tests. */
export function layoutGraph(r: ResearchResponse, visible: Set<Relation>, focus: GraphFocus = "all", theme: "light" | "dark" = "light"): { nodes: Node[]; edges: Edge[] } {
  const full = r.claim_relationships;
  const related = new Set(full.edges.filter((e) => e.relation !== "states").flatMap((e) => [e.source, e.target]));
  const keepClaim = (n: GraphNode) =>
    focus === "all" || (focus === "related" ? related.has(n.id) : n.data.category === focus);
  const allClaims = new Set(full.nodes.filter((n) => n.type === "claim").map((n) => n.id));
  const claimIds = new Set(full.nodes.filter((n) => n.type === "claim" && keepClaim(n)).map((n) => n.id));
  const keepEnd = (id: string) => !allClaims.has(id) || claimIds.has(id);
  const g = {
    nodes: full.nodes.filter((n) => n.type !== "claim" || claimIds.has(n.id)),
    edges: full.edges.filter((e) => keepEnd(e.source) && keepEnd(e.target)),
  };
  const linkedGaps = new Set(g.edges.map((e) => e.target));
  const claims = g.nodes.filter((n) => n.type === "claim")
    .sort((a, b) => String(a.data.category).localeCompare(String(b.data.category)) || a.id.localeCompare(b.id, undefined, { numeric: true }));
  const sources = g.nodes.filter((n) => n.type === "source");
  const gaps = g.nodes.filter((n) => n.type === "gap" && (focus === "all" || linkedGaps.has(n.id)));
  const height = Math.max(claims.length, 1) * ROW_H;
  const spread = (list: GraphNode[]) => {
    const step = list.length ? height / list.length : 0;
    return (i: number) => i * step + step / 2 - 30;
  };
  const ys = spread(sources), gy = spread(gaps);

  const nodeText = theme === "dark" ? "#E8EDF5" : "#26364D";
  const nodeShadow = theme === "dark" ? "0 10px 28px rgba(0,0,0,.28)" : "0 6px 18px rgba(32,52,80,.08)";
  const style = (bg: string, border: string) => ({
    background: bg, border: `1px solid ${border}`, color: nodeText, borderRadius: 10, fontSize: 11, fontFamily: "Inter, sans-serif", padding: 10, width: 240, boxShadow: nodeShadow,
  });
  const nodes: Node[] = [
    ...sources.map((n, i) => ({
      id: n.id, position: { x: COL_X.source, y: ys(i) }, data: { label: `${n.id} · ${n.label}` },
      style: style(theme === "dark" ? "#142a39" : "#f0f7fa", theme === "dark" ? "#2B7180" : "#8dbbc3"), sourcePosition: "right", targetPosition: "left",
    }) as Node),
    ...claims.map((n, i) => {
      const status = n.data.evidence_status as EvidenceStatus;
      return {
        id: n.id, position: { x: COL_X.claim, y: i * ROW_H }, sourcePosition: "right", targetPosition: "left",
        data: { label: `${n.id} [${fieldLabel(String(n.data.category))}] ${n.label.slice(0, 90)}` },
        style: { ...style(theme === "dark" ? "#202038" : "#f5f3fb", theme === "dark" ? "rgba(149,117,255,0.42)" : "rgba(111,92,184,.36)"), borderLeft: `4px solid ${EVIDENCE_META[status]?.color ?? "#6F685C"}`, width: 320 },
      } as Node;
    }),
    ...gaps.map((n, i) => ({
      id: n.id, position: { x: COL_X.gap, y: gy(i) }, data: { label: n.label }, targetPosition: "left",
      style: { ...style(theme === "dark" ? "#342d1f" : "#fff9ed", theme === "dark" ? "#F3B95F" : "#d5ab5b"), borderStyle: "dashed" },
    }) as Node),
  ];
  const shown = new Set(nodes.map((n) => n.id));
  const edges: Edge[] = g.edges.filter((e) => visible.has(e.relation) && shown.has(e.source) && shown.has(e.target)).map((e) => {
    const meta = RELATIONS[e.relation];
    return {
      id: e.id, source: e.source, target: e.target, animated: meta.animated, label: e.relation === "states" ? undefined : meta.label,
      labelStyle: { fill: meta.color, fontSize: 10 }, labelBgStyle: { fill: theme === "dark" ? "#202938" : "#ffffff" },
      style: { stroke: meta.color, strokeWidth: e.relation === "states" ? 1 : 2, strokeDasharray: meta.dash },
      markerEnd: { type: MarkerType.ArrowClosed, color: meta.color },
      type: e.relation === "corroborates" || e.relation === "conflicts_with" ? "smoothstep" : "default",
      data: { explanation: e.explanation },
    };
  });
  return { nodes, edges };
}

export function ClaimGraph() {
  const { result: r } = useResearch();
  const [visible, setVisible] = useState<Set<Relation>>(new Set(Object.keys(RELATIONS) as Relation[]));
  const [selected, setSelected] = useState<GraphNode | null>(null);
  const [view, setView] = useState<"3d" | "2d">("3d");
  const hasRelated = !!r?.claim_relationships.edges.some((e) => e.relation !== "states");
  const [focus, setFocus] = useState<GraphFocus>(hasRelated ? "related" : "all");
  const theme = typeof document !== "undefined" && document.querySelector(".app-root")?.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const layout = useMemo(() => (r ? layoutGraph(r, visible, focus, theme) : { nodes: [], edges: [] }), [r, visible, focus, theme]);
  if (!r) return null;
  if (!r.claim_relationships.nodes.length) return <EmptyState title="No relationships to show" />;
  const fields = Array.from(new Set(r.claims.map((c) => c.claim_category)));
  const claimIds = new Set(r.claims.map((c) => c.claim_id));
  const claimCount = layout.nodes.filter((n) => claimIds.has(n.id)).length;
  const shownNodes = r.claim_relationships.nodes.filter((n) => layout.nodes.some((item) => item.id === n.id));
  const byId = Object.fromEntries(r.claim_relationships.nodes.map((n) => [n.id, n]));
  const relatedEdges = selected ? r.claim_relationships.edges.filter((e) => e.source === selected.id || e.target === selected.id) : [];
  const selectedSource = selected?.type === "source" ? r.sources.find((source) => source.source_id === selected.id) : undefined;

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <Card title="How the evidence connects"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="mr-2 inline-flex rounded-lg border border-ink/15 bg-paper-2 p-1">
              <button type="button" onClick={() => setView("3d")} aria-pressed={view === "3d"} className={`tl-graph-view-button ${view === "3d" ? "is-active" : ""}`}>Spatial view</button>
              <button type="button" onClick={() => setView("2d")} aria-pressed={view === "2d"} className={`tl-graph-view-button ${view === "2d" ? "is-active" : ""}`}>2D diagram</button>
            </div>
            {(Object.keys(RELATIONS) as Relation[]).map((rel) => (
              <label key={rel} className="flex items-center gap-1.5 text-xs text-ink-2">
                <input type="checkbox" checked={visible.has(rel)} className="accent-signal"
                  onChange={() => setVisible((v) => { const n = new Set(v); if (n.has(rel)) n.delete(rel); else n.add(rel); return n; })} />
                <span className="inline-block h-0.5 w-4" style={{ background: RELATIONS[rel].color }} />{RELATIONS[rel].label}
              </label>
            ))}
          </div>
        }>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <select value={focus} onChange={(e) => setFocus(e.target.value)} aria-label="Graph focus"
            className="rounded-lg border border-ink/15 bg-paper-3 px-3 py-1.5 text-sm">
            <option value="related">Claims with relationships (corroboration, conflict, missing evidence)</option>
            <option value="all">All claims ({r.claims.length})</option>
            {fields.map((f) => <option key={f} value={f}>Field: {fieldLabel(f)}</option>)}
          </select>
          <span className="text-xs text-ink-2">{claimCount} claim(s) shown</span>
        </div>
        <p className="mb-3 text-xs text-ink-2">Every node and connection comes from extracted sources, claims and detected relationships. Select a node to open its source passage, claim detail or missing-field explanation.</p>
        {view === "3d" ? (
          <SpatialGraph theme={theme} nodes={shownNodes}
            edges={r.claim_relationships.edges.filter((e) => visible.has(e.relation) && layout.nodes.some((n) => n.id === e.source) && layout.nodes.some((n) => n.id === e.target))}
            selectedId={selected?.id ?? null} onSelect={setSelected} />
        ) : (
          <div className="tl-node-diagram">
            <ReactFlow key={focus} nodes={layout.nodes} edges={layout.edges} fitView fitViewOptions={{ maxZoom: 1.1 }} minZoom={0.2} nodesConnectable={false}
              onNodeClick={(_, n) => setSelected(byId[n.id] ?? null)} proOptions={{ hideAttribution: true }} colorMode={theme}>
              <Background color={theme === "dark" ? "rgba(160,180,215,0.12)" : "rgba(75,98,132,0.12)"} gap={24} />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>
        )}
      </Card>

      <Card title="Evidence inspector" className="h-fit">
        <label className="mb-4 block text-xs text-ink-2">Select a node
          <select aria-label="Select graph node" value={selected?.id ?? ""} onChange={(e) => setSelected(byId[e.target.value] ?? null)} className="mt-2 w-full rounded-lg border border-ink/15 bg-paper-3 px-3 py-2 text-xs">
            <option value="">Choose source, claim or gap…</option>
            {shownNodes.map((node) => <option key={node.id} value={node.id}>{node.type.toUpperCase()} · {node.id} · {node.label.slice(0, 70)}</option>)}
          </select>
        </label>
        {!selected ? <p className="text-sm text-ink-2">Select a source, claim or gap in the map or this list.</p> : (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Badge tone={selected.type === "source" ? "blue" : selected.type === "claim" ? "green" : "amber"}>{selected.type}</Badge>
              <span className="font-mono text-ink-2">{selected.id}</span>
            </div>
            <p className="text-ink">{selected.label}</p>
            {selected.type === "source" && (
              <div className="space-y-3 text-xs text-ink-2">
                <dl className="space-y-1">
                  <p>Publisher: {selectedSource?.publisher ?? "Not stated"}</p>
                  <p>Type: {String(selected.data.source_type).replace(/_/g, " ")}</p>
                  <p>Extraction: {selectedSource?.extraction_status ?? "unknown"}</p>
                  <p>Published: {String(selected.data.publication_date ?? "not stated")}</p>
                  {selectedSource?.date_status && <p>Date status: {selectedSource.date_status.replace(/_/g, " ")}</p>}
                  {selected.data.url ? <a className="block break-all text-signal hover:underline" href={String(selected.data.url)} target="_blank" rel="noopener noreferrer">Open original source ↗</a> : <p>{String(selected.data.filename ?? "")}</p>}
                </dl>
                {selectedSource?.extracted_text && (
                  <details className="rounded-lg border border-ink/10 bg-white/[0.02] p-3">
                    <summary className="cursor-pointer text-signal">Inspect extracted source text</summary>
                    <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words text-[11px] leading-5 text-ink-2">{selectedSource.extracted_text.slice(0, 10000)}{selectedSource.extracted_text.length > 10000 ? "\n\n[Preview truncated — open the source record for full extracted content.]" : ""}</pre>
                  </details>
                )}
              </div>
            )}
            {selected.type === "claim" && (
              <>
                <p className="text-ink-2">Evidence status: <span className="font-medium">{EVIDENCE_META[selected.data.evidence_status as EvidenceStatus]?.label}</span></p>
                <Quote text={String(selected.data.supporting_quote)} reference={
                  <>{String(selected.data.source_title ?? selected.data.source_id)}{selected.data.page_number ? ` · page ${selected.data.page_number}` : ""}{selected.data.section ? ` · § ${selected.data.section}` : ""}</>} />
                {selected.data.source_url ? <a className="break-all text-xs text-signal hover:underline" href={String(selected.data.source_url)} target="_blank" rel="noopener noreferrer">{String(selected.data.source_url)}</a> : null}
              </>
            )}
            {selected.type === "gap" && <p className="text-ink-2">{String(selected.data.explanation ?? "")}</p>}
            {relatedEdges.length > 0 && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">Relationships</p>
                <ul className="mt-1 space-y-1">
                  {relatedEdges.map((e) => (
                    <li key={e.id} className="text-xs text-ink-2">
                      <span style={{ color: RELATIONS[e.relation].color }}>{RELATIONS[e.relation].label}</span>: {e.source} → {e.target}
                      {e.relation !== "states" && <span className="block text-ink-3">{e.explanation}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
