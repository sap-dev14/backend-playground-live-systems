import { useState, useRef, useCallback } from "react";
import { useCommandParser } from "./useCommandParser";

export interface TerminalEntry {
  id: number;
  type: "input" | "output" | "error" | "system" | "typed";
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
      ],
    },
    {
      id: entryId++,
      type: "typed",
      content: ["Welcome to Saptadeep's system. Type 'help' to explore..."],
    },
    {
      id: entryId++,
      type: "system",
      content: [
        "",
        "  Type 'whoami' for engineer banner",
        "  Type 'projects' to explore deployed systems",
        "  Type 'open second-brain' to inspect architecture",
        "  Type 'theme crt' to enable retro CRT mode",
        "",
      ],
    },
  ]);
  const [activeView, setActiveView] = useState<ActiveView>({ type: "terminal" });
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [theme, setTheme] = useState<"default" | "crt">("default");
  const [contactFormOpen, setContactFormOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const appendOutput = useCallback((content: string[]) => {
    setHistory(prev => [...prev, { id: entryId++, type: "output", content }]);
  }, []);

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

        case "download": {
          appendOutput([
            "$ wget " + result.url,
            "  resolving downloads.saptadeep-sys... 200 OK",
            `  saving to: ./${result.filename}`,
            "  [█████████████████████████████████] 100%",
            `  '${result.filename}' saved.`,
          ]);
          // trigger actual download
          const a = document.createElement("a");
          a.href = result.url;
          a.download = result.filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          break;
        }

        case "contact-form":
          appendOutput([
            "$ contact --send",
            "  [FORM] composing message — fill the fields below",
            "  [TIP]  press ESC to cancel",
          ]);
          setContactFormOpen(true);
          break;

        case "theme":
          setTheme(result.mode);
          appendOutput(
            result.mode === "crt"
              ? ["$ theme crt", "  [VFX] CRT scanlines + vignette ENABLED", "  >> 'theme default' to disable"]
              : ["$ theme default", "  [VFX] CRT mode DISABLED"]
          );
          break;

        case "clear":
          setHistory([]);
          break;
      }
    },
    [parse, appendOutput]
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

  const submitContact = useCallback((name: string, email: string, message: string) => {
    setContactFormOpen(false);
    appendOutput([
      "$ sendmail -t saptadeep.sen14@gmail.com",
      `  [SMTP] from: ${name} <${email}>`,
      `  [SMTP] subject: portfolio contact (${message.length} chars)`,
      "  [SMTP] connecting to mx1.gmail.com:25...           [OK]",
      "  [SMTP] STARTTLS handshake...                       [OK]",
      "  [SMTP] DATA written, queued message-id=<msg_847f>  [OK]",
      "  [DONE] message delivered — Saptadeep typically replies within 24h",
      `  >> reach out anytime at saptadeep.sen14@gmail.com`,
    ]);
  }, [appendOutput]);

  const cancelContact = useCallback(() => {
    setContactFormOpen(false);
    appendOutput(["  [CANCEL] contact form aborted (ESC)"]);
  }, [appendOutput]);

  return {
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
  };
}
