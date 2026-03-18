import { useState } from "react";
import { motion } from "framer-motion";
import { SystemData, ApiEndpoint } from "@/data/systems";

interface Props {
  system: SystemData;
}

function MethodBadge({ method }: { method: ApiEndpoint["method"] }) {
  const colors: Record<ApiEndpoint["method"], string> = {
    GET:    "hsl(var(--terminal))",
    POST:   "hsl(var(--system-blue))",
    PUT:    "hsl(var(--warning))",
    PATCH:  "hsl(var(--warning))",
    DELETE: "hsl(var(--error))",
  };
  return (
    <span
      className="text-xs font-mono font-bold uppercase px-1.5 py-0.5"
      style={{ color: colors[method], border: `1px solid ${colors[method]}30`, background: `${colors[method]}10` }}
    >
      {method}
    </span>
  );
}

export default function ApiExplorerPanel({ system }: Props) {
  const [selected, setSelected] = useState<ApiEndpoint>(system.endpoints[0]);
  const [executing, setExecuting] = useState(false);
  const [response, setResponse] = useState<{ data: unknown; status: number; time: number } | null>(null);

  const execute = async () => {
    setExecuting(true);
    setResponse(null);
    await new Promise(r => setTimeout(r, selected.latency + Math.random() * 30));
    setResponse({
      data: selected.response,
      status: selected.statusCode,
      time: Math.round(selected.latency + Math.random() * 15),
    });
    setExecuting(false);
  };

  return (
    <div className="flex flex-col h-full font-mono">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border shrink-0"
           style={{ background: "hsl(var(--panel))" }}>
        <div className="flex items-center gap-2">
          <div className="noc-led-blue" />
          <span className="noc-label">API EXPLORER</span>
        </div>
        <span className="term-dim text-xs">{system.name}</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Endpoint list */}
        <div className="w-40 border-r border-border overflow-y-auto shrink-0"
             style={{ background: "hsl(var(--panel))" }}>
          {system.endpoints.map(ep => (
            <button
              key={ep.path}
              onClick={() => { setSelected(ep); setResponse(null); }}
              className="w-full text-left px-2 py-2 border-b border-border/50 transition-colors"
              style={{
                background: selected.path === ep.path ? "hsl(var(--muted))" : "transparent",
              }}
            >
              <div className="mb-0.5">
                <MethodBadge method={ep.method} />
              </div>
              <div className="term-dim text-xs break-all leading-tight" style={{ fontSize: "0.6rem" }}>
                {ep.path}
              </div>
            </button>
          ))}
        </div>

        {/* Inspector */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
          {/* Path + Execute */}
          <div className="flex items-center gap-2">
            <MethodBadge method={selected.method} />
            <span className="term-white text-xs font-mono flex-1">{selected.path}</span>
            <button
              onClick={execute}
              disabled={executing}
              className="px-3 py-1 text-xs font-mono font-semibold uppercase tracking-widest transition-all"
              style={{
                background: executing ? "hsl(var(--muted))" : "hsl(var(--terminal))",
                color: "hsl(var(--background))",
                opacity: executing ? 0.6 : 1,
                cursor: executing ? "wait" : "pointer",
              }}
            >
              {executing ? "EXEC..." : "EXECUTE"}
            </button>
          </div>

          <div className="term-dim text-xs" style={{ fontSize: "0.65rem" }}>
            {selected.description}
          </div>

          {/* Request body */}
          {selected.requestBody && (
            <div>
              <div className="noc-label mb-1">REQUEST BODY</div>
              <pre
                className="noc-panel p-2 text-xs leading-relaxed overflow-auto"
                style={{ color: "hsl(var(--system-blue))", fontSize: "0.65rem", maxHeight: 120 }}
              >
                {JSON.stringify(selected.requestBody, null, 2)}
              </pre>
            </div>
          )}

          {/* Response */}
          <div>
            <div className="noc-label mb-1">RESPONSE</div>
            {response ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-1"
              >
                <div className="flex items-center gap-3 text-xs">
                  <span
                    className="font-bold"
                    style={{ color: response.status < 300 ? "hsl(var(--terminal))" : "hsl(var(--error))" }}
                  >
                    {response.status} {response.status < 300 ? "OK" : "ERROR"}
                  </span>
                  <span className="term-dim">{response.time}ms</span>
                  <span className="term-dim">Content-Type: application/json</span>
                </div>
                <pre
                  className="noc-panel p-2 text-xs leading-relaxed overflow-auto"
                  style={{ color: "hsl(var(--terminal))", fontSize: "0.65rem", maxHeight: 160 }}
                >
                  {JSON.stringify(response.data, null, 2)}
                </pre>
              </motion.div>
            ) : (
              <div
                className="noc-panel p-3 text-xs"
                style={{ color: "hsl(var(--muted-foreground))" }}
              >
                {executing ? (
                  <span className="term-amber">⟳ executing request...</span>
                ) : (
                  "— press EXECUTE to send request —"
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
