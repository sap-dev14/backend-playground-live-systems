import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import BootSequence from "@/components/BootSequence";
import TopBar from "@/components/TopBar";
import Terminal from "@/components/Terminal";
import SystemDashboard from "@/components/SystemDashboard";
import MonitorDashboard from "@/components/MonitorDashboard";
import ApiExplorer from "@/components/ApiExplorer";
import { useTerminal } from "@/hooks/useTerminal";
import { SYSTEM_MAP } from "@/data/systems";

export default function Index() {
  const [booted, setBooted] = useState(false);
  const [startTime] = useState(Date.now());
  const [loadMultiplier, setLoadMultiplier] = useState(1);
  const [cpuLoad, setCpuLoad] = useState(24.8);
  const [glitching, setGlitching] = useState(false);

  // Update CPU load based on loadMultiplier
  useEffect(() => {
    const baseCpu = 24.8;
    const target = baseCpu + (loadMultiplier - 1) * 25;
    const t = setTimeout(() => setCpuLoad(target + Math.random() * 5), 200);
    return () => clearTimeout(t);
  }, [loadMultiplier]);

  const {
    history,
    activeView,
    execute,
    navigateHistory,
    closeView,
    inputRef,
    theme,
    contactFormOpen,
    submitContact,
    cancelContact,
  } = useTerminal();

  // Apply CRT class on body
  useEffect(() => {
    if (theme === "crt") document.body.classList.add("crt-active");
    else document.body.classList.remove("crt-active");
    return () => document.body.classList.remove("crt-active");
  }, [theme]);

  const handleTriggerFailure = useCallback(() => {
    setGlitching(true);
    setLoadMultiplier(prev => Math.min(prev + 1, 4));
    setTimeout(() => setGlitching(false), 600);
    setTimeout(() => setLoadMultiplier(prev => Math.max(prev - 1, 1)), 5000);
  }, []);

  const handleScaleService = useCallback(() => {
    setLoadMultiplier(prev => Math.min(prev + 0.5, 4));
    setTimeout(() => setLoadMultiplier(prev => Math.max(prev - 0.5, 1)), 8000);
  }, []);

  // Focus terminal input on boot complete
  const focusInput = useCallback(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [inputRef]);

  useEffect(() => {
    if (booted) focusInput();
  }, [booted, focusInput]);

  const stageContent = (() => {
    if (activeView.type === "dashboard") {
      const sys = SYSTEM_MAP[activeView.slug];
      if (!sys) return null;
      return (
        <SystemDashboard
          system={sys}
          onClose={closeView}
          loadMultiplier={loadMultiplier}
          onTriggerFailure={handleTriggerFailure}
          onScaleService={handleScaleService}
        />
      );
    }
    if (activeView.type === "monitor") {
      return <MonitorDashboard onClose={closeView} cpuLoad={cpuLoad} />;
    }
    if (activeView.type === "api") {
      return <ApiExplorer onClose={closeView} />;
    }
    return null;
  })();

  return (
    <>
      {/* Boot sequence overlay */}
      {!booted && <BootSequence onComplete={() => setBooted(true)} />}

      {/* Main NOC layout */}
      <AnimatePresence>
        {booted && (
          <motion.div
            className="flex flex-col h-screen overflow-hidden font-mono"
            style={{ background: "hsl(var(--background))" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Glitch overlay */}
            {glitching && (
              <div
                className="fixed inset-0 pointer-events-none z-50 glitch"
                style={{ background: "hsl(var(--error)/8%)" }}
              />
            )}

            {/* Top bar */}
            <TopBar startTime={startTime} cpuLoad={cpuLoad} />

            {/* Load simulator — bottom-right corner */}
            <LoadSimulator
              value={loadMultiplier}
              onChange={v => {
                setLoadMultiplier(v);
                if (v > 3) { setGlitching(true); setTimeout(() => setGlitching(false), 300); }
              }}
            />

            {/* Main grid — resizable when stage is open */}
            <div className="flex-1 overflow-hidden">
              {stageContent ? (
                <ResizablePanelGroup direction="horizontal" className="h-full">
                  <ResizablePanel defaultSize={32} minSize={20} maxSize={70} className="flex flex-col">
                    <Terminal
                      history={history}
                      activeView={activeView}
                      onExecute={execute}
                      onNavigateHistory={navigateHistory}
                      onCloseView={closeView}
                      inputRef={inputRef}
                      contactFormOpen={contactFormOpen}
                      onSubmitContact={submitContact}
                      onCancelContact={cancelContact}
                    />
                  </ResizablePanel>
                  <ResizableHandle
                    withHandle
                    className="bg-border hover:bg-terminal/30 transition-colors"
                  />
                  <ResizablePanel defaultSize={68} minSize={30}>
                    <motion.div
                      className="h-full overflow-hidden"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
                    >
                      {stageContent}
                    </motion.div>
                  </ResizablePanel>
                </ResizablePanelGroup>
              ) : (
                <div className="h-full flex flex-col">
                  <Terminal
                    history={history}
                    activeView={activeView}
                    onExecute={execute}
                    onNavigateHistory={navigateHistory}
                    onCloseView={closeView}
                    inputRef={inputRef}
                    contactFormOpen={contactFormOpen}
                    onSubmitContact={submitContact}
                    onCancelContact={cancelContact}
                  />
                </div>
              )}
            </div>

            {/* CRT overlay */}
            {theme === "crt" && <div className="crt-overlay" />}

            {/* Status bar */}
            <div
              className="flex items-center justify-between px-4 py-1 border-t border-border shrink-0"
              style={{ background: "hsl(var(--panel))", minHeight: 24 }}
            >
              <div className="flex items-center gap-3">
                <span className="term-dim" style={{ fontSize: "0.6rem" }}>
                  visitor@saptadeep-sys:~$ {activeView.type !== "terminal" ? `[${activeView.type.toUpperCase()}${activeView.type === "dashboard" ? `:${(activeView as any).slug}` : ""}]` : "READY"}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="term-dim" style={{ fontSize: "0.6rem" }}>
                  LOAD ×{loadMultiplier.toFixed(1)}
                </span>
                <span className="term-dim" style={{ fontSize: "0.6rem" }}>
                  4 SYSTEMS ONLINE · Kafka · Redis · Temporal
                </span>
                <span className="term-green" style={{ fontSize: "0.6rem" }}>
                  ● OPERATIONAL
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Load Simulator Widget ───────────────────────────────────────────────────

interface LoadSimProps {
  value: number;
  onChange: (v: number) => void;
}

function LoadSimulator({ value, onChange }: LoadSimProps) {
  return (
    <motion.div
      className="fixed bottom-8 right-4 z-40 noc-panel p-3 font-mono"
      style={{ width: 160 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8 }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="noc-label">SIMULATE LOAD</span>
        <span
          className="tabular-nums font-bold"
          style={{
            fontSize: "0.65rem",
            color: value > 3 ? "hsl(var(--error))" : value > 2 ? "hsl(var(--warning))" : "hsl(var(--terminal))",
          }}
        >
          ×{value.toFixed(1)}
        </span>
      </div>
      <input
        type="range"
        min={1}
        max={4}
        step={0.1}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full h-1 appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, hsl(var(--terminal)) ${((value - 1) / 3) * 100}%, hsl(var(--muted)) ${((value - 1) / 3) * 100}%)`,
          accentColor: value > 3 ? "hsl(var(--error))" : value > 2 ? "hsl(var(--warning))" : "hsl(var(--terminal))",
        }}
      />
      <div className="flex justify-between mt-1">
        <span className="term-dim" style={{ fontSize: "0.55rem" }}>IDLE</span>
        <span className="term-red" style={{ fontSize: "0.55rem" }}>CRITICAL</span>
      </div>
    </motion.div>
  );
}
