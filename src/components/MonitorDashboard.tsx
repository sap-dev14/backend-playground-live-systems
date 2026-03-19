import { SYSTEMS } from "@/data/systems";
import MetricsPanel from "./MetricsPanel";
import LogsPanel from "./LogsPanel";
import { motion } from "framer-motion";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { useState, useEffect } from "react";

function MiniSparkline({ color }: { color: string }) {
  const [data, setData] = useState(() =>
    Array.from({ length: 20 }, () => ({ v: Math.random() * 100 }))
  );
  useEffect(() => {
    const t = setInterval(() => {
      setData(prev => [...prev.slice(1), { v: Math.random() * 100 }]);
    }, 2000);
    return () => clearInterval(t);
  }, []);
  return (
    <ResponsiveContainer width="100%" height={32}>
      <AreaChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`grad_${color.replace(/[^a-z]/gi, "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.4} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1}
              fill={`url(#grad_${color.replace(/[^a-z]/gi, "")})`} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

interface Props {
  onClose: () => void;
  cpuLoad: number;
}

export default function MonitorDashboard({ onClose, cpuLoad }: Props) {
  return (
    <motion.div
      className="flex flex-col h-full font-mono"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-2 border-b border-border shrink-0"
        style={{ background: "hsl(var(--panel))" }}
      >
        <div className="flex items-center gap-2">
          <div className="noc-led-green" />
          <span className="term-green font-bold uppercase tracking-widest text-xs">
            GLOBAL MONITORING DASHBOARD
          </span>
          <span className="term-dim text-xs">— Grafana-style · live</span>
        </div>
        <button
          onClick={onClose}
          className="px-2 py-1 text-xs font-mono uppercase border border-border hover:border-foreground/30 transition-colors"
          style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.6rem" }}
        >
          ✕ CLOSE
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* System overview row */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "SYSTEMS ONLINE", value: "4/4", color: "hsl(var(--terminal))" },
            { label: "TOTAL RPS", value: "117/s", color: "hsl(var(--terminal))" },
            { label: "GLOBAL P99", value: `${(49 + cpuLoad * 0.3).toFixed(0)}ms`, color: cpuLoad > 70 ? "hsl(var(--warning))" : "hsl(var(--terminal))" },
            { label: "ERROR RATE", value: `${(0.01 + cpuLoad * 0.005).toFixed(3)}%`, color: cpuLoad > 80 ? "hsl(var(--error))" : "hsl(var(--warning))" },
          ].map(kpi => (
            <div key={kpi.label} className="noc-panel p-3">
              <div className="noc-label mb-2">{kpi.label}</div>
              <div className="metric-val" style={{ color: kpi.color, fontSize: "1.4rem" }}>
                {kpi.value}
              </div>
            </div>
          ))}
        </div>


        {/* Per-system status */}
        <div>
          <div className="noc-label mb-2">SYSTEM REGISTRY</div>
          <div className="grid grid-cols-2 gap-2">
            {SYSTEMS.map(sys => (
              <div key={sys.id} className="noc-panel p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="noc-led-green" />
                    <span className="term-white font-semibold uppercase tracking-wide" style={{ fontSize: "0.65rem" }}>
                      {sys.name}
                    </span>
                  </div>
                  <span className="term-green" style={{ fontSize: "0.6rem" }}>{sys.uptime}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  <div>
                    <div className="noc-label" style={{ fontSize: "0.55rem" }}>RPS</div>
                    <div className="term-blue tabular-nums" style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                      {(sys.metrics.rps * (1 + cpuLoad / 200)).toFixed(0)}
                    </div>
                  </div>
                  <div>
                    <div className="noc-label" style={{ fontSize: "0.55rem" }}>P99</div>
                    <div className="tabular-nums" style={{ color: "hsl(var(--terminal))", fontSize: "0.75rem", fontWeight: 600 }}>
                      {(sys.metrics.p99 * (1 + cpuLoad / 400)).toFixed(0)}ms
                    </div>
                  </div>
                  <div>
                    <div className="noc-label" style={{ fontSize: "0.55rem" }}>USERS</div>
                    <div className="term-amber tabular-nums" style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                      {(sys.metrics.activeUsers * (1 + cpuLoad / 300)).toFixed(0)}
                    </div>
                  </div>
                </div>
                <MiniSparkline color="hsl(142, 70%, 59%)" />
              </div>
            ))}
          </div>
        </div>

        {/* Global metrics + logs */}
        <div className="grid grid-cols-2 gap-3 h-64">
          <div className="noc-panel overflow-hidden">
            <MetricsPanel
              baseMetrics={{ rps: 1200, activeUsers: 4000, p50: 18, p95: 35, p99: 45, errorRate: 0.4 }}
              loadMultiplier={1 + cpuLoad / 100}
            />
          </div>
          <div className="noc-panel overflow-hidden">
            <LogsPanel intervalMs={600} />
          </div>
        </div>

        {/* CPU/MEM global gauges */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "CPU USAGE", value: cpuLoad, unit: "%", color: cpuLoad > 80 ? "hsl(var(--error))" : cpuLoad > 60 ? "hsl(var(--warning))" : "hsl(var(--terminal))" },
            { label: "MEMORY", value: 68.4 + cpuLoad * 0.1, unit: "%", color: "hsl(var(--system-blue))" },
            { label: "DISK I/O", value: 24 + cpuLoad * 0.3, unit: "MB/s", color: "hsl(var(--warning))" },
          ].map(g => (
            <div key={g.label} className="noc-panel p-3">
              <div className="noc-label mb-2">{g.label}</div>
              <div className="flex items-end gap-2 mb-2">
                <span className="metric-val tabular-nums" style={{ color: g.color, fontSize: "1.2rem" }}>
                  {g.value.toFixed(1)}
                </span>
                <span className="term-dim text-xs mb-0.5">{g.unit}</span>
              </div>
              <div className="h-1.5 w-full rounded-none overflow-hidden" style={{ background: "hsl(var(--muted))" }}>
                <motion.div
                  className="h-full"
                  style={{ background: g.color }}
                  animate={{ width: `${Math.min(g.value, 100)}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
