import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { GraphEdge, GraphNode } from "../../types/research";

type Point3 = { x: number; y: number; z: number };
type Projected = { x: number; y: number; scale: number; depth: number };

const NODE_COLORS = { source: "#4B83A1", claim: "#6A65A8", gap: "#B4823E" } as const;
const EDGE_COLORS: Record<GraphEdge["relation"], string> = {
  states: "rgba(83,125,158,.48)",
  corroborates: "rgba(54,132,99,.76)",
  conflicts_with: "rgba(184,78,87,.84)",
  missing_evidence: "rgba(180,130,62,.78)",
};

function positionNodes(nodes: GraphNode[]): Map<string, Point3> {
  const positions = new Map<string, Point3>();
  const groups: GraphNode["type"][] = ["source", "claim", "gap"];
  groups.forEach((type) => {
    const group = nodes.filter((n) => n.type === type);
    const baseX = type === "source" ? -1.65 : type === "claim" ? 0 : 1.65;
    const radius = type === "claim" ? 1.9 : 1.25;
    group.forEach((node, index) => {
      const golden = Math.PI * (3 - Math.sqrt(5));
      const angle = index * golden + (type === "source" ? 0.2 : type === "gap" ? 1.1 : 0);
      const ring = Math.sqrt((index + 0.5) / Math.max(group.length, 1));
      positions.set(node.id, {
        x: baseX + Math.cos(angle) * radius * ring * 0.42,
        y: Math.cos(angle * 1.17) * radius * ring,
        z: Math.sin(angle) * radius * ring,
      });
    });
  });
  return positions;
}

function rotate(point: Point3, yaw: number, pitch: number): Point3 {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x = point.x * cy - point.z * sy;
  const z = point.x * sy + point.z * cy;
  return { x, y: point.y * cp - z * sp, z: point.y * sp + z * cp };
}

export function SpatialGraph({ nodes, edges, selectedId, onSelect, theme = "light" }: {
  nodes: GraphNode[]; edges: GraphEdge[]; selectedId: string | null; onSelect: (node: GraphNode | null) => void; theme?: "light" | "dark";
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef<() => void>(() => {});
  const rotationRef = useRef({ yaw: -0.22, pitch: 0.12, zoom: 1 });
  const pointerRef = useRef({ down: false, moved: false, x: 0, y: 0, lastX: 0, lastY: 0 });
  const hoveredRef = useRef<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const positions = useMemo(() => positionNodes(nodes), [nodes]);
  const byId = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0, height = 0, dpr = 1;
    let projected = new Map<string, Projected>();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const rotation = rotationRef.current;
      const yaw = rotation.yaw;
      ctx.clearRect(0, 0, width, height);

      const bg = ctx.createLinearGradient(0, 0, 0, height);
      if (theme === "dark") { bg.addColorStop(0, "#1c2635"); bg.addColorStop(1, "#141c28"); }
      else { bg.addColorStop(0, "#f8fafc"); bg.addColorStop(1, "#edf1f6"); }
      ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);

      // A restrained perspective grid makes depth legible without decorative particles.
      ctx.save(); ctx.globalAlpha = theme === "dark" ? 0.19 : 0.34; ctx.strokeStyle = theme === "dark" ? "#64758d" : "#a9b5c5"; ctx.lineWidth = 1;
      for (let i = 0; i < 9; i++) {
        const y = height * 0.42 + i * height * 0.075;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(width * 0.5, y - 10, width, y); ctx.stroke();
      }
      for (let i = 0; i < 13; i++) {
        const x = (i / 12) * width;
        ctx.beginPath(); ctx.moveTo(width * 0.5 + (x - width * 0.5) * 0.18, height * 0.2); ctx.lineTo(x, height); ctx.stroke();
      }
      ctx.restore();

      const focal = Math.min(width, height) * 0.78 * rotation.zoom;
      const centerX = width * 0.5, centerY = height * 0.51;
      projected = new Map();
      positions.forEach((p, id) => {
        const r = rotate(p, yaw, rotation.pitch);
        const depth = 6.6 + r.z;
        const scale = focal / depth;
        projected.set(id, { x: centerX + r.x * scale, y: centerY + r.y * scale, scale, depth });
      });

      // Edges are rendered first so evidence nodes remain the foreground interaction targets.
      const sortedEdges = [...edges].sort((a, b) => {
        const za = (projected.get(a.source)?.depth ?? 99) + (projected.get(a.target)?.depth ?? 99);
        const zb = (projected.get(b.source)?.depth ?? 99) + (projected.get(b.target)?.depth ?? 99);
        return zb - za;
      });
      sortedEdges.forEach((edge) => {
        const a = projected.get(edge.source), b = projected.get(edge.target);
        if (!a || !b) return;
        const highlighted = selectedId && (edge.source === selectedId || edge.target === selectedId);
        ctx.save();
        ctx.globalAlpha = selectedId ? (highlighted ? 0.96 : 0.12) : 0.66;
        ctx.strokeStyle = EDGE_COLORS[edge.relation];
        ctx.lineWidth = highlighted ? 2 : edge.relation === "states" ? 1 : 1.35;
        if (edge.relation === "conflicts_with") ctx.setLineDash([5, 5]);
        if (edge.relation === "missing_evidence") ctx.setLineDash([2, 5]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y);
        const midX = (a.x + b.x) * 0.5;
        const midY = (a.y + b.y) * 0.5 - Math.min(36, Math.abs(a.x - b.x) * 0.08);
        ctx.quadraticCurveTo(midX, midY, b.x, b.y); ctx.stroke();
        ctx.restore();
      });

      const ordered = [...nodes].sort((a, b) => (projected.get(b.id)?.depth ?? 0) - (projected.get(a.id)?.depth ?? 0));
      ordered.forEach((node) => {
        const p = projected.get(node.id); if (!p) return;
        const radius = Math.max(3.4, (node.type === "claim" ? 7 : node.type === "source" ? 8 : 9) * p.scale / 140 * 1.4);
        const color = NODE_COLORS[node.type];
        const isSelected = selectedId === node.id;
        const isHovered = hoveredRef.current === node.id;
        const faded = selectedId && !isSelected && !edges.some((edge) => (edge.source === selectedId && edge.target === node.id) || (edge.target === selectedId && edge.source === node.id));
        ctx.save(); ctx.globalAlpha = faded ? 0.17 : Math.max(0.58, 1.08 - p.depth * 0.045);
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(p.x, p.y, radius * (isSelected ? 1.23 : 1), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = theme === "dark" ? (isSelected ? "#ffffff" : "#273447") : (isSelected ? "#26364f" : "#ffffff");
        ctx.lineWidth = isSelected ? 2.2 : 1.8;
        ctx.beginPath(); ctx.arc(p.x, p.y, radius * (isSelected ? 1.6 : 1.28), 0, Math.PI * 2); ctx.stroke();
        if (p.depth < 7.6 || isSelected || isHovered) {
          const label = node.label.length > 31 ? `${node.label.slice(0, 29)}…` : node.label;
          ctx.font = `${isSelected ? 650 : 550} ${Math.max(9, Math.min(11, 10 * p.scale / 100))}px DM Sans, sans-serif`;
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          const textWidth = ctx.measureText(label).width;
          const boxWidth = textWidth + 14;
          const boxHeight = 19;
          const boxX = p.x - boxWidth / 2;
          const boxY = p.y + radius + 5;
          ctx.fillStyle = theme === "dark" ? "rgba(25,35,49,.94)" : "rgba(255,255,255,.94)";
          ctx.strokeStyle = theme === "dark" ? "rgba(132,151,177,.25)" : "rgba(84,105,133,.19)";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.roundRect(boxX, boxY, boxWidth, boxHeight, 5); ctx.fill(); ctx.stroke();
          ctx.fillStyle = theme === "dark" ? "#e5ebf3" : "#29384e";
          ctx.fillText(label, p.x, boxY + boxHeight / 2 + 0.5);
        }
        ctx.restore();
      });
    };
    drawRef.current = draw;
    resize();
    const observer = new ResizeObserver(() => { resize(); draw(); });
    observer.observe(canvas);
    draw();
    return () => { drawRef.current = () => {}; observer.disconnect(); };
  }, [edges, nodes, positions, selectedId, theme]);

  function locate(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  function handleDown(event: PointerEvent<HTMLCanvasElement>) {
    const p = locate(event); pointerRef.current = { down: true, moved: false, x: p.x, y: p.y, lastX: p.x, lastY: p.y };
    event.currentTarget.setPointerCapture(event.pointerId); setDragging(true);
  }
  function handleMove(event: PointerEvent<HTMLCanvasElement>) {
    const p = locate(event);
    if (pointerRef.current.down) {
      const dx = p.x - pointerRef.current.lastX, dy = p.y - pointerRef.current.lastY;
      if (Math.abs(p.x - pointerRef.current.x) + Math.abs(p.y - pointerRef.current.y) > 4) pointerRef.current.moved = true;
      rotationRef.current.yaw += dx * 0.006;
      rotationRef.current.pitch = Math.max(-1.15, Math.min(1.15, rotationRef.current.pitch + dy * 0.005));
      pointerRef.current.lastX = p.x; pointerRef.current.lastY = p.y;
      drawRef.current();
    } else {
      // Hover selection is resolved against the same deterministic 3D projection.
      const rotation = rotationRef.current;
      const focal = Math.min(event.currentTarget.clientWidth, event.currentTarget.clientHeight) * 0.78 * rotation.zoom;
      const nearest = [...positions.entries()].map(([id, point]) => {
        const r = rotate(point, rotation.yaw, rotation.pitch);
        const depth = 6.6 + r.z;
        const x = event.currentTarget.clientWidth * 0.5 + r.x * focal / depth;
        const y = event.currentTarget.clientHeight * 0.51 + r.y * focal / depth;
        return { id, distance: Math.hypot(x - p.x, y - p.y) };
      }).filter((item) => item.distance < 24).sort((a, b) => a.distance - b.distance)[0];
      if (hoveredRef.current !== (nearest?.id ?? null)) {
        hoveredRef.current = nearest?.id ?? null;
        drawRef.current();
      }
      event.currentTarget.style.cursor = nearest ? "pointer" : "grab";
    }
  }
  function handleUp(event: PointerEvent<HTMLCanvasElement>) {
    const pointer = pointerRef.current;
    if (!pointer.moved) {
      const p = locate(event); const rotation = rotationRef.current;
      const focal = Math.min(event.currentTarget.clientWidth, event.currentTarget.clientHeight) * 0.78 * rotation.zoom;
      const nearest = [...positions.entries()].map(([id, point]) => {
        const r = rotate(point, rotation.yaw, rotation.pitch);
        const depth = 6.6 + r.z;
        const x = event.currentTarget.clientWidth * 0.5 + r.x * focal / depth;
        const y = event.currentTarget.clientHeight * 0.51 + r.y * focal / depth;
        return { id, distance: Math.hypot(x - p.x, y - p.y) };
      }).filter((item) => item.distance < 28).sort((a, b) => a.distance - b.distance)[0];
      if (nearest) { const node = byId.get(nearest.id); if (node) onSelect(node); }
      else { onSelect(null); }
    }
    pointerRef.current.down = false; setDragging(false);
  }
  function resetView() { rotationRef.current = { yaw: -0.22, pitch: 0.12, zoom: 1 }; onSelect(null); drawRef.current(); }
  function zoom(amount: number) { rotationRef.current.zoom = Math.min(1.5, Math.max(0.68, rotationRef.current.zoom + amount)); drawRef.current(); }

  return (
    <div className={`tl-spatial-stage ${theme === "dark" ? "is-dark" : "is-light"}`} data-testid="claim-graph">
      <canvas ref={canvasRef} className="block h-[520px] w-full touch-none sm:h-[620px]" role="img" aria-label="Interactive spatial evidence graph. Drag to rotate, scroll to zoom, select a node to inspect evidence. Use the Select graph node menu for keyboard access."
        onPointerDown={handleDown} onPointerMove={handleMove} onPointerUp={handleUp} onPointerCancel={handleUp} onWheel={(e) => { e.preventDefault(); zoom(e.deltaY > 0 ? -0.06 : 0.06); }} />
      <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
        <span className="tl-spatial-chip">Relationship map</span>
        <span className="tl-spatial-chip">{nodes.length} items · {edges.length} links</span>
      </div>
      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
        <div className="tl-spatial-legend">
          {(["source", "claim", "gap"] as const).map((type) => <span key={type} className="flex items-center gap-1.5 capitalize"><i className="h-2 w-2 rounded-full" style={{ background: NODE_COLORS[type], boxShadow: `0 0 10px ${NODE_COLORS[type]}` }}/>{type}</span>)}
        </div>
        <div className="flex items-center gap-2">
          <span className="tl-spatial-hint">{dragging ? "Rotate the map" : "Drag to rotate · Scroll to zoom · Select an item"}</span>
          <button type="button" onClick={() => zoom(-0.12)} className="tl-spatial-control" aria-label="Zoom out">−</button>
          <button type="button" onClick={() => zoom(0.12)} className="tl-spatial-control" aria-label="Zoom in">+</button>
          <button type="button" onClick={resetView} className="tl-spatial-control">Reset view</button>
        </div>
      </div>
    </div>
  );
}
