import { useEffect, useRef, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

interface MetricPoint {
  t: string;
  rps: number;
  p99: number;
  p95: number;
  p50: number;
  errors: number;
}

function randRange(base: number, spread: number) {
  return Math.max(0, base + (Math.random() - 0.5) * spread);
}

interface Props {
  baseMetrics: {
    rps: number;
    activeUsers: number;
    p50: number;
    p95: number;
    p99: number;
    errorRate: number;
  };
  loadMultiplier?: number; // 1..5
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="noc-panel px-2 py-1.5 text-xs font-mono">
      <div className="term-dim mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} style={{ color: p.stroke || p.fill }}>
          {p.dataKey}: {typeof p.value === "number" ? p.value.toFixed(1) : p.value}
        </div>
      ))}
    </div>
  );
};

export default function MetricsPanel({ baseMetrics, loadMultiplier = 1 }: Props) {
  const [data, setData] = useState<MetricPoint[]>(() => {
    const now = Date.now();
    return Array.from({ length: 30 }, (_, i) => ({
      t: new Date(now - (29 - i) * 2000).toISOString().slice(14, 19),
      rps: randRange(baseMetrics.rps * loadMultiplier, baseMetrics.rps * 0.3),
      p99: randRange(baseMetrics.p99 * loadMultiplier, 8),
      p95: randRange(baseMetrics.p95 * loadMultiplier, 5),
      p50: randRange(baseMetrics.p50 * loadMultiplier, 4),
      errors: randRange(baseMetrics.errorRate * loadMultiplier * 10, 3),
    }));
  });

  const [live, setLive] = useState({
    rps: baseMetrics.rps * loadMultiplier,
    users: baseMetrics.activeUsers,
    p99: baseMetrics.p99 * loadMultiplier,
    p95: baseMetrics.p95 * loadMultiplier,
    p50: baseMetrics.p50 * loadMultiplier,
    errors: baseMetrics.errorRate * loadMultiplier,
  });

  useEffect(() => {
    const t = setInterval(() => {
      const m = loadMultiplier;
      const newPoint: MetricPoint = {
        t: new Date().toISOString().slice(14, 19),
        rps:    randRange(baseMetrics.rps * m, baseMetrics.rps * 0.25),
        p99:    randRange(baseMetrics.p99 * m, 8),
        p95:    randRange(baseMetrics.p95 * m, 5),
        p50:    randRange(baseMetrics.p50 * m, 3),
        errors: randRange(baseMetrics.errorRate * m * 10, 3),
      };
      setData(prev => [...prev.slice(-29), newPoint]);
      setLive({
        rps:    newPoint.rps,
        users:  randRange(baseMetrics.activeUsers * m, baseMetrics.activeUsers * 0.05),
        p99:    newPoint.p99,
        p95:    newPoint.p95,
        p50:    newPoint.p50,
        errors: newPoint.errors,
      });
    }, 1800);
    return () => clearInterval(t);
  }, [baseMetrics, loadMultiplier]);

  const p99Color = live.p99 > 80 ? "hsl(var(--error))" : live.p99 > 50 ? "hsl(var(--warning))" : "hsl(var(--terminal))";

  return (
    <div className="flex flex-col h-full font-mono">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border shrink-0"
           style={{ background: "hsl(var(--panel))" }}>
        <div className="flex items-center gap-2">
          <div className="noc-led-blue" />
          <span className="noc-label">TELEMETRY</span>
        </div>
        <span className="term-dim text-xs">live · 2s interval</span>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {/* KPI row */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "RPS", value: live.rps.toFixed(0), color: "hsl(var(--terminal))" },
            { label: "USERS", value: Math.round(live.users).toString(), color: "hsl(var(--system-blue))" },
            { label: "P99", value: `${live.p99.toFixed(0)}ms`, color: p99Color },
            { label: "ERR%", value: `${live.errors.toFixed(1)}%`, color: live.errors > 5 ? "hsl(var(--error))" : "hsl(var(--warning))" },
          ].map(kpi => (
            <div key={kpi.label} className="noc-panel p-2">
              <div className="noc-label mb-1">{kpi.label}</div>
              <div className="metric-val" style={{ color: kpi.color, fontSize: "1.1rem" }}>
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* RPS chart */}
        <div>
          <div className="noc-label mb-2">REQUESTS / SEC</div>
          <div className="noc-panel p-2" style={{ height: 90 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 2, right: 4, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="rpsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--terminal))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--terminal))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="t" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 8, fontFamily: "JetBrains Mono" }} interval={9} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 8, fontFamily: "JetBrains Mono" }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="rps" stroke="hsl(var(--terminal))" strokeWidth={1.5} fill="url(#rpsGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latency chart */}
        <div>
          <div className="noc-label mb-2">LATENCY PERCENTILES (ms)</div>
          <div className="noc-panel p-2" style={{ height: 90 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 2, right: 4, bottom: 0, left: -20 }}>
                <XAxis dataKey="t" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 8, fontFamily: "JetBrains Mono" }} interval={9} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 8, fontFamily: "JetBrains Mono" }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="p99" stroke="hsl(var(--error))" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="p95" stroke="hsl(var(--warning))" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="p50" stroke="hsl(var(--terminal))" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-1">
            {[
              { label: "p99", color: "hsl(var(--error))" },
              { label: "p95", color: "hsl(var(--warning))" },
              { label: "p50", color: "hsl(var(--terminal))" },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-1">
                <div className="w-4 h-px" style={{ background: l.color }} />
                <span className="term-dim" style={{ fontSize: "0.6rem" }}>{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
