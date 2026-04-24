import { useEffect, useRef, useState, KeyboardEvent } from "react";
import { motion } from "framer-motion";

interface Props {
  onSubmit: (name: string, email: string, message: string) => void;
  onCancel: () => void;
}

type Field = "name" | "email" | "message";

const FIELD_ORDER: Field[] = ["name", "email", "message"];
const PROMPTS: Record<Field, string> = {
  name: "name      >",
  email: "email     >",
  message: "message   >",
};

export default function ContactForm({ onSubmit, onCancel }: Props) {
  const [active, setActive] = useState<Field>("name");
  const [values, setValues] = useState<Record<Field, string>>({ name: "", email: "", message: "" });
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [active]);

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const trimmed = draft.trim();
      if (!trimmed) return;
      const next = { ...values, [active]: trimmed };
      setValues(next);
      setDraft("");
      const idx = FIELD_ORDER.indexOf(active);
      if (idx === FIELD_ORDER.length - 1) {
        onSubmit(next.name, next.email, next.message);
      } else {
        setActive(FIELD_ORDER[idx + 1]);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -2 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="border-l-2 pl-2 my-1 space-y-0.5"
      style={{ borderColor: "hsl(var(--system-blue))" }}
    >
      <div className="leading-relaxed" style={{ color: "hsl(var(--system-blue))", fontSize: "0.7rem" }}>
        ┌─ COMPOSE MESSAGE ──────────────────────────────────
      </div>

      {FIELD_ORDER.map(field => {
        const isDone = !!values[field];
        const isActive = active === field;
        return (
          <div key={field} className="flex items-start gap-2 leading-relaxed" style={{ fontSize: "0.7rem" }}>
            <span style={{ color: isDone ? "hsl(var(--terminal))" : "hsl(var(--muted-foreground))" }}>
              {isDone ? "✔" : isActive ? "›" : " "}
            </span>
            <span style={{ color: "hsl(var(--system-blue))", whiteSpace: "pre" }}>
              {PROMPTS[field]}
            </span>
            {isDone ? (
              <span style={{ color: "hsl(var(--foreground))" }}>{values[field]}</span>
            ) : isActive ? (
              <div className="flex items-center flex-1">
                <input
                  ref={inputRef}
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  onKeyDown={handleKey}
                  className="bg-transparent outline-none flex-1"
                  style={{
                    color: "hsl(var(--foreground))",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.7rem",
                  }}
                  placeholder={field === "email" ? "you@domain.com" : field === "message" ? "your message..." : "your name"}
                  spellCheck={false}
                  autoComplete="off"
                />
              </div>
            ) : (
              <span style={{ color: "hsl(var(--muted-foreground))" }}>—</span>
            )}
          </div>
        );
      })}

      <div className="leading-relaxed" style={{ color: "hsl(var(--system-blue))", fontSize: "0.7rem" }}>
        └─ [ENTER] to submit each field · [ESC] to cancel ──
      </div>
    </motion.div>
  );
}
