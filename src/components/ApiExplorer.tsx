import { useState } from "react";
import { motion } from "framer-motion";
import { SYSTEMS } from "@/data/systems";
import ApiExplorerPanel from "./ApiExplorerPanel";

interface Props {
  onClose: () => void;
}

export default function ApiExplorer({ onClose }: Props) {
  const [selectedSystem, setSelectedSystem] = useState(SYSTEMS[0]);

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
          <div className="noc-led-blue" />
          <span className="term-blue font-bold uppercase tracking-widest text-xs">
            API EXPLORER
          </span>
          <span className="term-dim text-xs">— Postman-style interface</span>
        </div>
        <button
          onClick={onClose}
          className="px-2 py-1 text-xs font-mono uppercase border border-border hover:border-foreground/30 transition-colors"
          style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.6rem" }}
        >
          ✕ CLOSE
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* System selector */}
        <div
          className="w-44 border-r border-border overflow-y-auto shrink-0"
          style={{ background: "hsl(var(--panel))" }}
        >
          <div className="px-3 py-2 border-b border-border">
            <div className="noc-label">SYSTEMS</div>
          </div>
          {SYSTEMS.map(sys => (
            <button
              key={sys.id}
              onClick={() => setSelectedSystem(sys)}
              className="w-full text-left px-3 py-2 border-b border-border/50 transition-colors"
              style={{
                background: selectedSystem.id === sys.id ? "hsl(var(--muted))" : "transparent",
              }}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <div
                  className="w-1 h-1 rounded-full"
                  style={{ background: "hsl(var(--terminal))" }}
                />
                <span className="term-white font-semibold" style={{ fontSize: "0.6rem" }}>
                  {sys.slug}
                </span>
              </div>
              <div className="term-dim" style={{ fontSize: "0.55rem" }}>
                {sys.endpoints.length} endpoints
              </div>
            </button>
          ))}
        </div>

        {/* API panel */}
        <div className="flex-1 overflow-hidden">
          <ApiExplorerPanel system={selectedSystem} />
        </div>
      </div>
    </motion.div>
  );
}
