import { useState, useRef, useCallback } from "react";
import { useCommandParser } from "./useCommandParser";

export interface TerminalEntry {
  id: number;
  type: "input" | "output" | "error" | "system";
  content: string[];
}

export type ActiveView =
  | { type: "terminal" }
  | { type: "dashboard"; slug: string }
  | { type: "monitor" }
  | { type: "api" };

let entryId = 0;

export function useTerminal() {
  const { parse } = useCommandParser();
  const [history, setHistory] = useState<TerminalEntry[]>([
    {
      id: entryId++,
      type: "system",
      content: [
        "visitor@saptadeep-sys:~$ SYSTEM INITIALIZED. STANDING BY FOR COMMANDS.",
        "",
        "  ┌──────────────────────────────────────────────────┐",
        "  │  NOC Control Surface — saptadeep-sys v2.4.0      │",
        "  │  4 systems operational · Kafka · Redis · Temporal │",
        "  └──────────────────────────────────────────────────┘",
        "",
        "  Type 'help' to list all commands",
        "  Type 'about' for engineer profile",
        "  Type 'projects' to explore deployed systems",
        "  Type 'open second-brain' to inspect architecture",
        "",
      ],
    },
  ]);
  const [activeView, setActiveView] = useState<ActiveView>({ type: "terminal" });
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const execute = useCallback(
    (input: string) => {
      const trimmed = input.trim();

      if (trimmed) {
        setCmdHistory(prev => [trimmed, ...prev.slice(0, 49)]);
      }
      setHistoryIndex(-1);

      // Add input line to history
      setHistory(prev => [
        ...prev,
        { id: entryId++, type: "input", content: [`visitor@saptadeep-sys:~$ ${input}`] },
      ]);

      const result = parse(input);

      switch (result.type) {
        case "text":
          if (result.lines.length > 0) {
            setHistory(prev => [
              ...prev,
              { id: entryId++, type: "output", content: result.lines },
            ]);
          }
          break;

        case "error":
          setHistory(prev => [
            ...prev,
            { id: entryId++, type: "error", content: [`bash: ${result.message}`] },
          ]);
          break;

        case "view":
          if (result.view === "dashboard" && result.payload) {
            setHistory(prev => [
              ...prev,
              { id: entryId++, type: "output", content: [`$ opening system: ${result.payload}...`, `  [DASHBOARD LOADED]` ] },
            ]);
            setActiveView({ type: "dashboard", slug: result.payload! });
          } else if (result.view === "monitor") {
            setHistory(prev => [
              ...prev,
              { id: entryId++, type: "output", content: ["$ opening monitoring dashboard...", "  [GRAFANA PANEL LOADED]"] },
            ]);
            setActiveView({ type: "monitor" });
          } else if (result.view === "api") {
            setHistory(prev => [
              ...prev,
              { id: entryId++, type: "output", content: ["$ launching API explorer...", "  [API EXPLORER LOADED]"] },
            ]);
            setActiveView({ type: "api" });
          }
          break;

        case "clear":
          setHistory([]);
          break;
      }
    },
    [parse]
  );

  const navigateHistory = useCallback(
    (direction: "up" | "down", currentValue: string): string => {
      if (direction === "up") {
        const newIndex = Math.min(historyIndex + 1, cmdHistory.length - 1);
        setHistoryIndex(newIndex);
        return cmdHistory[newIndex] ?? currentValue;
      } else {
        const newIndex = Math.max(historyIndex - 1, -1);
        setHistoryIndex(newIndex);
        return newIndex === -1 ? "" : cmdHistory[newIndex];
      }
    },
    [historyIndex, cmdHistory]
  );

  const closeView = useCallback(() => {
    setActiveView({ type: "terminal" });
    setHistory(prev => [
      ...prev,
      { id: entryId++, type: "system", content: ["  [PANEL CLOSED] — back to terminal"] },
    ]);
  }, []);

  return { history, activeView, execute, navigateHistory, closeView, inputRef };
}
