import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface LogEntry {
  id: number;
  level: "INFO" | "WARN" | "ERROR" | "DB" | "CACHE" | "KAFKA";
  message: string;
  ts: string;
}

let logId = 0;

const LOG_TEMPLATES = [
  { level: "INFO" as const, messages: [
    "Request received → POST /api/messages",
    "WebSocket connection established [user_id: u_%RAND%]",
    "Session authenticated → JWT valid",
    "Health check → 200 OK [12ms]",
    "Rate limiter: token bucket refilled",
    "Request received → GET /api/rooms/room_%RAND%",
    "Load balancer: routed to ws-server-2",
  ]},
  { level: "DB" as const, messages: [
    "Query executed: INSERT messages (2ms)",
    "Index scan: users.email [1ms]",
    "Slow query detected: JOIN messages×users [43ms]",
    "Write concern acknowledged: w=majority",
    "Connection pool: 12/50 active",
  ]},
  { level: "CACHE" as const, messages: [
    "CACHE HIT → session:u_%RAND% [0.3ms]",
    "CACHE MISS → room:room_%RAND% [fallback to DB]",
    "SET context:sess_%RAND% TTL=3600",
    "Redis pub: channel=room_%RAND% subscribers=47",
    "Cache eviction: LRU → freed 128MB",
  ]},
  { level: "KAFKA" as const, messages: [
    "PRODUCER SENT: topic=chat.messages offset=%RAND%",
    "CONSUMER LAG: partition=0 lag=3",
    "BATCH COMMIT: 128 messages → mongo",
    "Rebalance: consumer group chat-consumers",
  ]},
  { level: "WARN" as const, messages: [
    "Rate limit threshold: 90% → user_id: u_%RAND%",
    "OpenAI retry #1: 429 Too Many Requests",
    "Context window: 96k/128k tokens used",
    "Replica lag: 250ms [acceptable]",
  ]},
  { level: "ERROR" as const, messages: [
    "Connection timeout: node-02.internal:6379",
    "Kafka broker unreachable: retrying (1/3)",
    "DB deadlock detected: transaction rolled back",
  ]},
];

function getRandomLog(): Omit<LogEntry, "id" | "ts"> {
  const group = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
  const msg = group.messages[Math.floor(Math.random() * group.messages.length)];
  return {
    level: group.level,
    message: msg.replace(/%RAND%/g, () => Math.floor(Math.random() * 9999).toString().padStart(4, "0")),
  };
}

function now() {
  return new Date().toISOString().replace("T", " ").slice(0, 23);
}

const levelColor: Record<LogEntry["level"], string> = {
  INFO:  "hsl(var(--terminal))",
  DB:    "hsl(var(--system-blue))",
  CACHE: "hsl(var(--system-blue))",
  KAFKA: "hsl(var(--warning))",
  WARN:  "hsl(var(--warning))",
  ERROR: "hsl(var(--error))",
};

interface Props {
  intervalMs?: number;
}

export default function LogsPanel({ intervalMs = 1200 }: Props) {
  const [logs, setLogs] = useState<LogEntry[]>(() =>
    Array.from({ length: 8 }, () => ({
      id: logId++,
      ts: now(),
      ...getRandomLog(),
    }))
  );
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => {
      setLogs(prev => {
        const next = [...prev, { id: logId++, ts: now(), ...getRandomLog() }];
        return next.slice(-120);
      });
    }, intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div className="flex flex-col h-full font-mono">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border shrink-0"
           style={{ background: "hsl(var(--panel))" }}>
        <div className="flex items-center gap-2">
          <div className="noc-led-amber" />
          <span className="noc-label">SYSTEM LOGS</span>
        </div>
        <span className="term-dim text-xs">streaming · tail -f</span>
      </div>

      {/* Log stream */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
        {logs.map(log => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.1 }}
            className="flex items-baseline gap-2 text-xs leading-relaxed"
          >
            <span className="term-dim tabular-nums shrink-0" style={{ fontSize: "0.6rem" }}>
              {log.ts.slice(11, 23)}
            </span>
            <span
              className="shrink-0 font-semibold uppercase text-xs"
              style={{ color: levelColor[log.level], minWidth: "3.5rem", fontSize: "0.65rem" }}
            >
              [{log.level}]
            </span>
            <span className="term-dim" style={{ fontSize: "0.68rem" }}>
              {log.message}
            </span>
          </motion.div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
