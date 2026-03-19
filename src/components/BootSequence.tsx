import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const BOOT_LINES = [
  { text: "BIOS v2.4.0 [UEFI SECURE BOOT ENABLED]", delay: 0 },
  { text: "Initializing kernel... linux-6.7.2-arch                [OK]", delay: 300 },
  { text: "Starting container runtime (Docker)...                 [OK]", delay: 650 },
  { text: "Mounting distributed nodes...", delay: 950 },
  { text: "  /dev/sda1 → /           [OK]", delay: 1100 },
  { text: "  /dev/sda2 → /data        [OK]", delay: 1250 },
  { text: "Connecting to Kafka cluster (3 brokers)...             [OK]", delay: 1500 },
  { text: "Warming Redis cache (LRU eviction policy)...           [OK]", delay: 1800 },
  { text: "Booting microservices...", delay: 2100 },
  { text: "  second-brain             [STARTED]", delay: 2300 },
  { text: "  ai-assistant-backend     [STARTED]", delay: 2450 },
  { text: "  ezdocs                   [STARTED]", delay: 2600 },
  { text: "  rapidrest                [STARTED]", delay: 2750 },
  { text: "Loading Temporal workflow engine...                    [OK]", delay: 3000 },
  { text: "Running health checks...", delay: 3300 },
  { text: "  4/4 systems OPERATIONAL", delay: 3500 },
  { text: "", delay: 3750 },
  { text: "████████████████████████████████████████████ 100%", delay: 3900 },
  { text: "", delay: 4100 },
  { text: "SYSTEM READY. Welcome, visitor.", delay: 4200 },
];

interface Props {
  onComplete: () => void;
}

export default function BootSequence({ onComplete }: Props) {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    BOOT_LINES.forEach(({ text, delay }, i) => {
      const t = setTimeout(() => {
        setVisibleLines(prev => [...prev, text]);
        if (i === BOOT_LINES.length - 1) {
          setTimeout(() => setDone(true), 400);
        }
      }, delay);
      timers.push(t);
    });

    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (done) {
      const t = setTimeout(onComplete, 600);
      return () => clearTimeout(t);
    }
  }, [done, onComplete]);

  return (
    <AnimatePresence>
      {!done ? (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col justify-center"
          style={{ background: "hsl(var(--background))" }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
        >
          {/* CRT scanline overlay */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,0,0.015) 2px, rgba(0,255,0,0.015) 4px)",
            }}
          />

          <div className="relative z-10 max-w-3xl w-full mx-auto px-8 py-12 font-mono">
            {/* Header */}
            <div className="mb-8 border border-terminal/30 p-4">
              <div className="term-green text-xs uppercase tracking-widest mb-1">
                ■ SYSTEM BOOT — NOC CONTROL SURFACE · saptadeep-sys v2.4.0
              </div>
              <div className="term-dim text-xs">
                Architecture: x86_64 | Memory: 32GB DDR5 | Cores: 16 | Owner: Saptadeep Sen
              </div>
            </div>

            {/* Boot log */}
            <div className="space-y-0.5 min-h-[320px]">
              {visibleLines.map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.1 }}
                  className="text-xs font-mono leading-relaxed"
                  style={{
                    color: line.includes("STARTED") || line.includes("[OK]") || line.includes("ONLINE") || line.includes("OPERATIONAL")
                      ? "hsl(var(--terminal))"
                      : line.includes("READY") || line.includes("100%")
                      ? "hsl(var(--terminal))"
                      : line.includes("BIOS") || line.includes("SYSTEM")
                      ? "hsl(var(--foreground))"
                      : "hsl(var(--muted-foreground))",
                    fontWeight: line.includes("READY") ? 700 : 400,
                  }}
                >
                  {line || "\u00A0"}
                </motion.div>
              ))}
              {/* Blinking cursor */}
              <div className="flex items-center gap-1">
                <span className="term-green text-xs">▋</span>
                <span
                  className="inline-block w-2 h-3 bg-terminal animate-caret"
                />
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
