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
    "POST /api/v1/content → 202 Accepted contentId=64f3%RAND%",
    "GET /api/v1/content/search?q=kafka → 200 [183ms]",
    "POST /api/v1/messages → queued msgId=a7f3-%RAND%",
    "GET /api/v1/sessions/sess_%RAND% → 200 [4ms]",
    "Health check → 200 OK [9ms]",
    "SSE stream opened userId=%RAND%",
    "JWT verified user u_%RAND% owns doc_%RAND%",
    "content:enriched pushed to all clients",
  ]},
  { level: "DB" as const, messages: [
    "MongoDB: content updated status=enriched [8ms]",
    "MongoDB: vector upsert doc_%RAND% dim=1536 [12ms]",
    "PostgreSQL: session write sess_%RAND% [5ms]",
    "MongoDB: auto-save triggered doc_%RAND% (debounced)",
    "PostgreSQL: consumer offset committed offset=%RAND%",
  ]},
  { level: "CACHE" as const, messages: [
    "Redis HIT session_id=sess_%RAND% latency=2ms",
    "Redis SET session_id=sess_%RAND% TTL=3600s",
    "Redis PUBLISH sse:69baf%RAND% fan-out=2 tabs",
    "Redis HIT rate=%RAND% miss=22%",
    "BullMQ job dispatched scrape-%RAND%",
    "BullMQ job dispatched enrich-%RAND%",
  ]},
  { level: "KAFKA" as const, messages: [
    "Producer sent msg_id=a7f3 partition=2 offset=%RAND%",
    "Consumer committed offset=%RAND% (idempotent)",
    "Heartbeat broker=kafka-2 lag=0",
    "DLQ rate: 0 poison pills · main pipeline clear",
    "Consumer group rebalance: 0 members added",
  ]},
  { level: "WARN" as const, messages: [
    "BullMQ: job retry #1 (Groq timeout) → backoff 2s",
    "LLM provider groq-llama3.3 latency=4.2s (slow)",
    "OpenAI embedding queue depth: 3 pending",
    "S3 upload latency: 1.2s (8.2KB) — acceptable",
  ]},
  { level: "ERROR" as const, messages: [
    "LLM provider groq failed → fallback to OpenAI",
    "BullMQ: job moved to DLQ (max retries exceeded)",
    "Kafka broker kafka-3 unreachable: retrying 1/3",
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
