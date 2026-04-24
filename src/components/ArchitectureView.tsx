import { useState } from "react";
import { motion } from "framer-motion";
import { SystemData, ArchNode, ArchConnection } from "@/data/systems";

const nodeColors: Record<ArchNode["type"], string> = {
  client:   "hsl(var(--muted-foreground))",
  gateway:  "hsl(var(--system-blue))",
  service:  "hsl(var(--terminal))",
  database: "hsl(var(--warning))",
  cache:    "hsl(217 91% 70%)",
  queue:    "hsl(var(--error))",
  external: "hsl(var(--muted-foreground))",
  storage:  "hsl(var(--warning))",
};

const typeLabels: Record<ArchNode["type"], string> = {
  client:   "CLIENT",
  gateway:  "GATEWAY",
  service:  "SVC",
  database: "DB",
  cache:    "CACHE",
  queue:    "QUEUE",
  external: "EXTERN",
  storage:  "STORE",
};

interface Pos { x: number; y: number }

function getCenter(node: ArchNode, w: number, h: number): Pos {
  return { x: (node.x / 100) * w, y: (node.y / 100) * h };
}

interface Props {
  system: SystemData;
  onNodeClick: (nodeId: string) => void;
  activeNode: string | null;
}

export default function ArchitectureView({ system, onNodeClick, activeNode }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const W = 560;
  const H = 320;

  // Connections that touch hovered/active node
  const highlightedConnections = new Set<string>();
  const focusId = hovered || activeNode;
  if (focusId) {
    system.connections.forEach(c => {
      if (c.from === focusId || c.to === focusId) {
        highlightedConnections.add(`${c.from}→${c.to}`);
      }
    });
  }

  return (
    <div className="flex flex-col h-full font-mono">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border shrink-0"
           style={{ background: "hsl(var(--panel))" }}>
        <div className="flex items-center gap-2">
          <div className="noc-led-green" />
          <span className="noc-label">ARCHITECTURE MAP</span>
        </div>
        <span className="term-dim text-xs uppercase tracking-wider">{system.name}</span>
      </div>

      <div className="flex-1 relative overflow-hidden" style={{ background: "hsl(var(--background))" }}>
        {/* Grid background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(hsl(var(--border)/40) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border)/40) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 w-full h-full"
          style={{ zIndex: 1 }}
        >
          {/* Connections */}
          {system.connections.map(conn => {
            const fromNode = system.nodes.find(n => n.id === conn.from);
            const toNode = system.nodes.find(n => n.id === conn.to);
            if (!fromNode || !toNode) return null;
            const from = getCenter(fromNode, W, H);
            const to = getCenter(toNode, W, H);
            const key = `${conn.from}→${conn.to}`;
            const isHighlighted = highlightedConnections.has(key);
            const mx = (from.x + to.x) / 2;
            const my = (from.y + to.y) / 2;

            return (
              <g key={key}>
                <motion.line
                  x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                  stroke={isHighlighted ? "hsl(var(--terminal))" : "hsl(var(--border))"}
                  strokeWidth={isHighlighted ? 1.5 : 1}
                  strokeDasharray={isHighlighted ? "none" : "4 4"}
                  opacity={focusId && !isHighlighted ? 0.2 : 0.8}
                  animate={{ opacity: focusId && !isHighlighted ? 0.15 : 0.7 }}
                  transition={{ duration: 0.2 }}
                />
                {/* Continuous packet flow on every connection */}
                <motion.circle
                  r={isHighlighted ? 3 : 2}
                  fill={isHighlighted ? "hsl(var(--terminal))" : "hsl(var(--system-blue))"}
                  opacity={focusId && !isHighlighted ? 0.3 : isHighlighted ? 1 : 0.7}
                  initial={{ offsetDistance: "0%" } as any}
                  animate={{ offsetDistance: "100%" } as any}
                  transition={{
                    duration: isHighlighted ? 1.2 : 2.4 + ((from.x + to.y) % 7) * 0.15,
                    repeat: Infinity,
                    ease: "linear",
                    delay: ((from.x + to.x) % 13) * 0.12,
                  }}
                  style={{
                    offsetPath: `path('M ${from.x} ${from.y} L ${to.x} ${to.y}')`,
                    filter: isHighlighted ? "drop-shadow(0 0 4px hsl(var(--terminal)))" : "none",
                  } as any}
                />
                {/* Secondary packet for highlighted connections (denser flow) */}
                {isHighlighted && (
                  <motion.circle
                    r={2}
                    fill="hsl(var(--terminal))"
                    opacity={0.7}
                    initial={{ offsetDistance: "0%" } as any}
                    animate={{ offsetDistance: "100%" } as any}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "linear", delay: 0.6 }}
                    style={{
                      offsetPath: `path('M ${from.x} ${from.y} L ${to.x} ${to.y}')`,
                    } as any}
                  />
                )}
                {/* Protocol label */}
                {conn.protocol && isHighlighted && (
                  <text
                    x={mx} y={my - 4}
                    textAnchor="middle"
                    fill="hsl(var(--terminal))"
                    fontSize="7"
                    fontFamily="JetBrains Mono"
                    opacity={0.9}
                  >
                    {conn.protocol}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Node elements */}
        {system.nodes.map(node => {
          const pos = getCenter(node, W, H);
          const isActive = activeNode === node.id || hovered === node.id;
          const color = nodeColors[node.type];
          const isFaded = focusId && focusId !== node.id && !highlightedConnections.has(`${focusId}→${node.id}`) && !highlightedConnections.has(`${node.id}→${focusId}`);

          return (
            <motion.div
              key={node.id}
              className="absolute cursor-pointer"
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: "translate(-50%, -50%)",
                zIndex: 10,
                opacity: isFaded ? 0.25 : 1,
              }}
              animate={{ opacity: isFaded ? 0.25 : 1 }}
              transition={{ duration: 0.2 }}
              onMouseEnter={() => setHovered(node.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onNodeClick(node.id)}
            >
              <div
                className="px-2 py-1.5 text-center transition-all duration-150"
                style={{
                  background: isActive ? `${color}15` : "hsl(var(--panel))",
                  border: `1px solid ${isActive ? color : "hsl(var(--border))"}`,
                  boxShadow: isActive ? `0 0 12px ${color}30` : "none",
                  minWidth: 72,
                }}
              >
                <div className="flex items-center justify-center gap-1 mb-0.5">
                  <div
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: color, boxShadow: `0 0 4px ${color}` }}
                  />
                  <span
                    className="uppercase font-bold tracking-widest"
                    style={{ color, fontSize: "0.5rem" }}
                  >
                    {typeLabels[node.type]}
                  </span>
                </div>
                <div
                  className="font-semibold uppercase tracking-wide"
                  style={{ color: isActive ? color : "hsl(var(--foreground))", fontSize: "0.6rem" }}
                >
                  {node.label}
                </div>
                <div className="flex justify-center mt-0.5">
                  <div
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      background: node.status === "OPERATIONAL" ? "hsl(var(--terminal))" :
                                  node.status === "DEGRADED" ? "hsl(var(--warning))" :
                                  "hsl(var(--error))",
                      boxShadow: `0 0 3px currentColor`,
                    }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
