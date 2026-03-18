import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const BOOT_LINES = [
  { text: "BIOS v2.4.0 [UEFI SECURE BOOT ENABLED]", delay: 0 },
  { text: "Initializing kernel... linux-6.7.2-arch", delay: 300 },
  { text: "Starting container runtime... [dockerd OK]", delay: 700 },
  { text: "Mounting volumes...", delay: 1000 },
  { text: "  /dev/sda1 → /          [OK]", delay: 1200 },
  { text: "  /dev/sda2 → /data       [OK]", delay: 1350 },
  { text: "Connecting to distributed nodes...", delay: 1600 },
  { text: "  node-01.internal  10.0.0.1  ● ONLINE", delay: 1850 },
  { text: "  node-02.internal  10.0.0.2  ● ONLINE", delay: 2050 },
  { text: "  node-03.internal  10.0.0.3  ● ONLINE", delay: 2250 },
  { text: "Bootstrapping microservices...", delay: 2500 },
  { text: "  chat-system      [STARTED]", delay: 2700 },
  { text: "  ai-assistant     [STARTED]", delay: 2850 },
  { text: "  contest-tracker  [STARTED]", delay: 3000 },
  { text: "  edtech-platform  [STARTED]", delay: 3150 },
  { text: "Configuring Redis cluster... [OK]", delay: 3350 },
  { text: "Starting Kafka broker... [OK]", delay: 3550 },
  { text: "Running health checks...", delay: 3750 },
  { text: "  4/4 systems OPERATIONAL", delay: 3950 },
  { text: "", delay: 4200 },
  { text: "████████████████████████ 100%", delay: 4400 },
  { text: "", delay: 4600 },
  { text: "SYSTEM READY.", delay: 4700 },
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
                ■ SYSTEM BOOT — NOC CONTROL SURFACE v2.4.0
              </div>
              <div className="term-dim text-xs">
                Architecture: x86_64 | Memory: 32GB DDR5 | Cores: 16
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
                    color: line.includes("STARTED") || line.includes("OK") || line.includes("ONLINE") || line.includes("OPERATIONAL")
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
