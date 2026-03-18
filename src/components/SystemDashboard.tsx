import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SystemData } from "@/data/systems";
import ArchitectureView from "./ArchitectureView";
import MetricsPanel from "./MetricsPanel";
import LogsPanel from "./LogsPanel";
import ApiExplorerPanel from "./ApiExplorerPanel";

type Tab = "arch" | "metrics" | "logs" | "api" | "decisions" | "challenges";

interface Props {
  system: SystemData;
  onClose: () => void;
  loadMultiplier: number;
  onTriggerFailure: () => void;
  onScaleService: () => void;
}

const TABS: { id: Tab; label: string }[] = [
  { id: "arch",       label: "ARCHITECTURE" },
  { id: "metrics",    label: "TELEMETRY" },
  { id: "logs",       label: "LOGS" },
  { id: "api",        label: "API" },
  { id: "decisions",  label: "DECISIONS" },
  { id: "challenges", label: "CHALLENGES" },
];

function statusColor(s: string) {
  if (s === "OPERATIONAL") return "hsl(var(--terminal))";
  if (s === "DEGRADED") return "hsl(var(--warning))";
  return "hsl(var(--error))";
}

export default function SystemDashboard({ system, onClose, loadMultiplier, onTriggerFailure, onScaleService }: Props) {
  const [tab, setTab] = useState<Tab>("arch");
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const handleNodeClick = (id: string) => {
    setSelectedNode(id === selectedNode ? null : id);
    setActiveNode(id === selectedNode ? null : id);
  };

  const node = selectedNode ? system.nodes.find(n => n.id === selectedNode) : null;

  return (
    <motion.div
      className="flex flex-col h-full font-mono"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
    >
      {/* Dashboard header */}
      <div
        className="flex items-center justify-between px-4 py-2 border-b border-border shrink-0"
        style={{ background: "hsl(var(--panel))" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-2 h-2 rounded-full"
            style={{ background: statusColor(system.status), boxShadow: `0 0 6px ${statusColor(system.status)}` }}
          />
          <span className="term-white font-bold uppercase tracking-widest text-xs">
            {system.name}
          </span>
          <span
            className="text-xs px-1.5 py-0.5 font-bold uppercase"
            style={{ color: statusColor(system.status), border: `1px solid ${statusColor(system.status)}40`, fontSize: "0.6rem" }}
          >
            {system.status}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Stats */}
          <div className="hidden md:flex items-center gap-4 text-xs">
            <div><span className="noc-label">SCALE</span> <span className="term-green">{system.scale}</span></div>
            <div><span className="noc-label">LATENCY</span> <span className="term-green">{system.latency}</span></div>
            <div><span className="noc-label">UPTIME</span> <span className="term-green">{system.uptime}</span></div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onScaleService}
              className="px-2 py-1 text-xs font-mono uppercase tracking-wider border border-sys-blue/40 transition-colors hover:bg-sys-blue/10"
              style={{ color: "hsl(var(--system-blue))", fontSize: "0.6rem" }}
            >
              SCALE+
            </button>
            <button
              onClick={onTriggerFailure}
              className="px-2 py-1 text-xs font-mono uppercase tracking-wider border border-error/40 transition-colors hover:bg-destructive/10"
              style={{ color: "hsl(var(--error))", fontSize: "0.6rem" }}
            >
              TRIGGER FAILURE
            </button>
            <button
              onClick={onClose}
              className="px-2 py-1 text-xs font-mono uppercase tracking-wider border border-border transition-colors hover:border-foreground/30"
              style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.6rem" }}
            >
              ✕ CLOSE
            </button>
          </div>
        </div>
      </div>

      {/* Tech stack */}
      <div
        className="flex items-center gap-2 px-4 py-1.5 border-b border-border shrink-0 overflow-x-auto"
        style={{ background: "hsl(var(--panel))" }}
      >
        <span className="noc-label shrink-0">STACK</span>
        {system.techStack.map(t => (
          <span
            key={t}
            className="text-xs font-mono px-1.5 py-0.5 shrink-0"
            style={{ color: "hsl(var(--system-blue))", border: "1px solid hsl(var(--system-blue)/25)", fontSize: "0.6rem" }}
          >
            {t}
          </span>
        ))}
      </div>

      {/* Tabs */}
      <div
        className="flex items-center border-b border-border shrink-0 overflow-x-auto"
        style={{ background: "hsl(var(--panel))" }}
      >
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="px-3 py-2 text-xs font-mono uppercase tracking-wider transition-colors whitespace-nowrap"
            style={{
              color: tab === t.id ? "hsl(var(--terminal))" : "hsl(var(--muted-foreground))",
              borderBottom: tab === t.id ? "1px solid hsl(var(--terminal))" : "1px solid transparent",
              background: tab === t.id ? "hsl(var(--terminal)/5)" : "transparent",
              fontSize: "0.65rem",
              letterSpacing: "0.08em",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            className="h-full"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {tab === "arch" && (
              <div className="flex h-full">
                <div className="flex-1 overflow-hidden">
                  <ArchitectureView
                    system={system}
                    onNodeClick={handleNodeClick}
                    activeNode={activeNode}
                  />
                </div>
                {/* Node detail panel */}
                <AnimatePresence>
                  {node && (
                    <motion.div
                      className="w-52 border-l border-border overflow-y-auto"
                      style={{ background: "hsl(var(--panel))" }}
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 208, opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-3 py-3 space-y-3 text-xs font-mono">
                        <div className="term-green font-bold uppercase">{node.label}</div>
                        <div>
                          <span className="noc-label">TYPE</span>
                          <div className="term-white">{node.type.toUpperCase()}</div>
                        </div>
                        <div>
                          <span className="noc-label">STATUS</span>
                          <div style={{ color: "hsl(var(--terminal))" }}>{node.status}</div>
                        </div>
                        <div>
                          <span className="noc-label">CONNECTIONS</span>
                          <div className="space-y-0.5 mt-1">
                            {system.connections
                              .filter(c => c.from === node.id || c.to === node.id)
                              .map(c => (
                                <div key={`${c.from}→${c.to}`} className="term-dim" style={{ fontSize: "0.6rem" }}>
                                  {c.from === node.id
                                    ? `→ ${c.to} [${c.protocol}]`
                                    : `← ${c.from} [${c.protocol}]`}
                                </div>
                              ))
                            }
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {tab === "metrics" && (
              <MetricsPanel baseMetrics={system.metrics} loadMultiplier={loadMultiplier} />
            )}

            {tab === "logs" && (
              <LogsPanel intervalMs={Math.max(300, 1200 / loadMultiplier)} />
            )}

            {tab === "api" && (
              <ApiExplorerPanel system={system} />
            )}

            {tab === "decisions" && (
              <div className="h-full overflow-y-auto px-4 py-3 space-y-4">
                <div className="noc-label mb-2">ENGINEERING DECISIONS</div>
                {system.engineeringDecisions.map((d, i) => (
                  <motion.div
                    key={i}
                    className="noc-panel p-3 space-y-2"
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="term-amber font-bold uppercase" style={{ fontSize: "0.65rem" }}>
                        ▶ {d.title}
                      </span>
                    </div>
                    <div className="term-dim leading-relaxed" style={{ fontSize: "0.68rem" }}>
                      {d.reason}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {tab === "challenges" && (
              <div className="h-full overflow-y-auto px-4 py-3 space-y-4">
                <div className="noc-label mb-2">PRODUCTION CHALLENGES</div>
                {system.challenges.map((c, i) => (
                  <motion.div
                    key={i}
                    className="noc-panel p-3 space-y-2"
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ background: "hsl(var(--error))", boxShadow: "0 0 4px hsl(var(--error))" }}
                      />
                      <span className="term-red font-bold uppercase" style={{ fontSize: "0.65rem" }}>
                        {c.title}
                      </span>
                    </div>
                    <div className="term-dim leading-relaxed" style={{ fontSize: "0.68rem" }}>
                      {c.detail}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
