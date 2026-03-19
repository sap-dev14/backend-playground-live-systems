import { useEffect, useState } from "react";

function useClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return time;
}

function useUptime(startTime: number) {
  const [uptime, setUptime] = useState(0);
  useEffect(() => {
    const t = setInterval(() => {
      setUptime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(t);
  }, [startTime]);
  return uptime;
}

function formatUptime(seconds: number) {
  const h = Math.floor(seconds / 3600).toString().padStart(2, "0");
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
}

interface Props {
  startTime: number;
  cpuLoad: number;
}

export default function TopBar({ startTime, cpuLoad }: Props) {
  const time = useClock();
  const uptime = useUptime(startTime);

  const cpuColor =
    cpuLoad > 85 ? "term-red" :
    cpuLoad > 60 ? "term-amber" :
    "term-green";

  return (
    <div
      className="flex items-center justify-between px-4 py-1.5 border-b border-border"
      style={{ background: "hsl(var(--panel))", minHeight: 32 }}
    >
      {/* Left: Branding */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="noc-led-green" />
          <span className="term-green text-xs font-mono font-semibold tracking-widest uppercase">
            NOC // saptadeep-sys
          </span>
        </div>
        <span className="term-dim text-xs font-mono">v2.4.0</span>
        <span className="term-dim text-xs font-mono">|</span>
        <span className="term-dim text-xs font-mono">4 SYSTEMS ONLINE</span>
        <span className="term-dim text-xs font-mono">|</span>
        <span className="term-dim text-xs font-mono hidden lg:inline">Kafka · Redis · Temporal · BullMQ</span>
      </div>

      {/* Center: Metrics */}
      <div className="hidden md:flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="noc-label">CPU</span>
          <span className={`metric-val-sm font-mono tabular-nums ${cpuColor}`}>
            {cpuLoad.toFixed(1)}%
          </span>
          <div
            className="h-1.5 w-16 rounded-none overflow-hidden"
            style={{ background: "hsl(var(--muted))" }}
          >
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${cpuLoad}%`,
                background: cpuLoad > 85
                  ? "hsl(var(--error))"
                  : cpuLoad > 60
                  ? "hsl(var(--warning))"
                  : "hsl(var(--terminal))",
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="noc-label">MEM</span>
          <span className="term-blue metric-val-sm font-mono tabular-nums">
            68.4%
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="noc-label">NET</span>
          <span className="term-amber metric-val-sm font-mono tabular-nums">
            2.4 MB/s
          </span>
        </div>
      </div>

      {/* Right: Time + Uptime */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="noc-label">UPTIME</span>
          <span className="term-green metric-val-sm font-mono tabular-nums">
            {formatUptime(uptime)}
          </span>
        </div>
        <span className="term-dim text-xs font-mono">|</span>
        <span className="term-green text-xs font-mono tabular-nums">
          {time.toLocaleTimeString("en-US", { hour12: false })}
        </span>
        <span className="term-dim text-xs font-mono">UTC</span>
      </div>
    </div>
  );
}
