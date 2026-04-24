import { useEffect, useRef, useState, KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { TerminalEntry, ActiveView } from "@/hooks/useTerminal";
import { COMMAND_NAMES, SYSTEM_SLUGS } from "@/data/commands";
import TypedLine from "./TypedLine";
import ContactForm from "./ContactForm";

interface Props {
  history: TerminalEntry[];
  activeView: ActiveView;
  onExecute: (cmd: string) => void;
  onNavigateHistory: (dir: "up" | "down", current: string) => string;
  onCloseView: () => void;
  inputRef: React.RefObject<HTMLInputElement>;
  contactFormOpen?: boolean;
  onSubmitContact?: (name: string, email: string, message: string) => void;
  onCancelContact?: () => void;
}

function lineColor(entry: TerminalEntry, line: string): string {
  if (entry.type === "error") return "hsl(var(--error))";
  if (entry.type === "system") return "hsl(var(--terminal))";
  if (entry.type === "input") return "hsl(var(--foreground))";
  // Output line coloring
  if (line.includes("[ACTIVE]") || line.includes("[PROD]") || line.includes("● OPERATIONAL")) return "hsl(var(--terminal))";
  if (line.includes("[INFO]") || line.includes("[OK]") || line.includes("[DONE]")) return "hsl(var(--terminal))";
  if (line.includes("[WARN]") || line.includes("[KAFKA]") || line.includes("[CACHE") || line.includes("[QUEUE]")) return "hsl(var(--warning))";
  if (line.includes("[ERROR]") || line.includes("[FAIL]")) return "hsl(var(--error))";
  if (line.includes("[DB]") || line.includes("[REDIS]") || line.includes("[MONGO]")) return "hsl(var(--system-blue))";
  if (line.includes("[PREV]")) return "hsl(var(--muted-foreground))";
  if (line.startsWith("  >>") || line.startsWith("  TIP")) return "hsl(var(--system-blue))";
  if (line.includes("OPERATIONAL") || line.includes("STARTED") || line.includes("ONLINE")) return "hsl(var(--terminal))";
  if (line.includes("███") || line.includes("░░")) return "hsl(var(--terminal))";
  if (line.startsWith("  ═") || line.startsWith("  ─") || line.startsWith("  ┌") || line.startsWith("  └") || line.startsWith("  │") || line.startsWith("  ╔") || line.startsWith("  ╚") || line.startsWith("  ║")) return "hsl(var(--border))";
  if (line.includes("[PROFILE]") || line.includes("[LOCATION]") || line.includes("[ROLE]") || line.includes("[BIO]")) return "hsl(var(--system-blue))";
  if (line.includes("[EDUCATION]") || line.includes("[COMPETITIVE]") || line.includes("[LINKS]")) return "hsl(var(--warning))";
  if (line.includes("[LANGUAGES]") || line.includes("[BACKEND]") || line.includes("[DATABASES]") || line.includes("[MESSAGING]") || line.includes("[CONCEPTS]")) return "hsl(var(--system-blue))";
  if (line.includes("[System]")) return "hsl(var(--terminal))";
  if (line.includes("►")) return "hsl(var(--foreground))";
  return "hsl(var(--muted-foreground))";
}

export default function Terminal({ history, onExecute, onNavigateHistory, inputRef, contactFormOpen, onSubmitContact, onCancelContact }: Props) {
  const [input, setInput] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, contactFormOpen]);

  // Auto-complete
  useEffect(() => {
    if (!input) { setSuggestion(""); return; }
    const lower = input.toLowerCase();
    const all = [...COMMAND_NAMES, ...SYSTEM_SLUGS.map(s => `open ${s}`)];
    const match = all.find(c => c.startsWith(lower) && c !== lower);
    setSuggestion(match ? match.slice(lower.length) : "");
  }, [input]);

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onExecute(input);
      setInput("");
      setSuggestion("");
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (suggestion) setInput(input + suggestion);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setInput(onNavigateHistory("up", input));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setInput(onNavigateHistory("down", input));
    }
  };

  return (
    <div
      className="flex flex-col h-full font-mono text-xs"
      style={{ background: "hsl(var(--background))" }}
      onClick={() => inputRef.current?.focus()}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 py-1.5 border-b border-border shrink-0"
        style={{ background: "hsl(var(--panel))" }}
      >
        <div className="flex items-center gap-2">
          <div className="noc-led-green" />
          <span className="noc-label">TERMINAL</span>
        </div>
        <span className="term-dim text-xs">bash 5.2.0 · visitor@saptadeep-sys</span>
      </div>

      {/* Output */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {history.map(entry => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.08 }}
          >
            {entry.type === "typed" ? (
              <div
                className="leading-relaxed whitespace-pre"
                style={{ color: "hsl(var(--terminal))", fontWeight: 500, fontSize: "0.72rem" }}
              >
                <TypedLine text={entry.content[0] || ""} speed={28} />
              </div>
            ) : (
              entry.content.map((line, i) => (
                <div
                  key={i}
                  className="leading-relaxed whitespace-pre"
                  style={{
                    color: lineColor(entry, line),
                    fontWeight: entry.type === "input" ? 500 : 400,
                    fontSize: "0.7rem",
                  }}
                >
                  {line || "\u00A0"}
                </div>
              ))
            )}
          </motion.div>
        ))}
        {contactFormOpen && onSubmitContact && onCancelContact && (
          <ContactForm onSubmit={onSubmitContact} onCancel={onCancelContact} />
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input line */}
      {!contactFormOpen && (
        <div
          className="flex items-center gap-2 px-3 py-2 border-t border-border shrink-0"
          style={{ background: "hsl(var(--panel))" }}
        >
          <span className="term-green text-xs font-semibold whitespace-nowrap">
            visitor@saptadeep-sys:~$
          </span>
          <div className="relative flex-1 flex items-center">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              className="bg-transparent outline-none term-white text-xs font-mono w-full z-10 relative"
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
            />
            {/* Ghost suggestion */}
            {suggestion && (
              <span
                className="absolute left-0 pointer-events-none text-xs font-mono select-none"
                style={{ color: "hsl(var(--muted-foreground))", paddingLeft: `${input.length}ch` }}
              >
                {suggestion}
              </span>
            )}
            {/* Caret */}
            {!input && (
              <span
                className="inline-block w-1.5 h-3 ml-0.5 animate-caret"
                style={{ background: "hsl(var(--terminal))" }}
              />
            )}
          </div>
          {suggestion && (
            <span className="term-dim text-xs shrink-0">[TAB]</span>
          )}
        </div>
      )}
    </div>
  );
}
