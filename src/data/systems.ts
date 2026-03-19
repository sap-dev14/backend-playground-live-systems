// ═══════════════════════════════════════════
//  SYSTEM REGISTRY — Saptadeep Sen Portfolio
// ═══════════════════════════════════════════

export type SystemStatus = "OPERATIONAL" | "DEGRADED" | "CRITICAL";

export interface ApiEndpoint {
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  path: string;
  description: string;
  requestBody?: Record<string, unknown>;
  response: Record<string, unknown>;
  statusCode: number;
  latency: number;
}

export interface ArchNode {
  id: string;
  label: string;
  type: "gateway" | "service" | "database" | "cache" | "queue" | "client" | "external" | "storage";
  x: number;
  y: number;
  status: SystemStatus;
  tooltip?: string;
}

export interface ArchConnection {
  from: string;
  to: string;
  label?: string;
  protocol?: string;
}

export interface SystemData {
  id: string;
  name: string;
  slug: string;
  status: SystemStatus;
  description: string;
  techStack: string[];
  scale: string;
  concurrency?: string;
  latency: string;
  uptime: string;
  nodes: ArchNode[];
  connections: ArchConnection[];
  endpoints: ApiEndpoint[];
  engineeringDecisions: { title: string; reason: string }[];
  challenges: { title: string; detail: string }[];
  metrics: {
    rps: number;
    activeUsers: number;
    p50: number;
    p95: number;
    p99: number;
    errorRate: number;
  };
  extraMetrics?: Record<string, string>;
}

export const SYSTEMS: SystemData[] = [
  // ──────────────────────────────────────────────────────────────────────────
  //  1. SECOND BRAIN
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: "second-brain",
    name: "Second Brain",
    slug: "second-brain",
    status: "OPERATIONAL",
    description: "AI-powered personal knowledge management system. Content is scraped, enriched via LLM, embedded into 1536d vectors, and made semantically searchable. Real-time updates pushed via Redis pub/sub → SSE fan-out.",
    techStack: ["Node.js", "Express", "MongoDB", "Redis", "BullMQ", "OpenAI", "AWS S3"],
    scale: "847 saved items | 98.1% enriched",
    concurrency: "8 SSE connections",
    latency: "~180ms search",
    uptime: "99.92%",
    metrics: { rps: 47, activeUsers: 12, p50: 120, p95: 160, p99: 180, errorRate: 0.02 },
    extraMetrics: {
      "Active users":      "12",
      "Saved items":       "847",
      "Enriched":          "831 (98.1%)",
      "Avg enrichment":    "4.2s",
      "Embedding dims":    "1536 (text-embedding-3-small)",
      "Search latency":    "~180ms",
      "SSE connections":   "8",
      "Redis channels":    "8 (one per user)",
      "S3 objects":        "831",
    },
    nodes: [
      { id: "client",     label: "Browser Client",    type: "client",   x: 4,  y: 42, status: "OPERATIONAL", tooltip: "React SPA — SSE subscriber" },
      { id: "api",        label: "Express API",        type: "gateway",  x: 20, y: 42, status: "OPERATIONAL", tooltip: "POST /content → 202 Accepted in <50ms" },
      { id: "scrapeQ",    label: "BullMQ scrape",      type: "queue",    x: 36, y: 20, status: "OPERATIONAL", tooltip: "concurrency: 3, retry exp backoff 2s→4s→8s" },
      { id: "enrichQ",    label: "BullMQ enrich",      type: "queue",    x: 36, y: 62, status: "OPERATIONAL", tooltip: "concurrency: 2, stalledInterval: 60s" },
      { id: "s3",         label: "AWS S3",             type: "storage",  x: 54, y: 12, status: "OPERATIONAL", tooltip: "Raw article content — up to 2MB text files" },
      { id: "llm",        label: "Groq / OpenAI",      type: "external", x: 54, y: 42, status: "OPERATIONAL", tooltip: "groq-llama3.3 primary, OpenAI fallback" },
      { id: "embed",      label: "OpenAI Embed",       type: "external", x: 54, y: 68, status: "OPERATIONAL", tooltip: "text-embedding-3-small → 1536d vector" },
      { id: "mongo",      label: "MongoDB",            type: "database", x: 72, y: 28, status: "OPERATIONAL", tooltip: "Stores metadata + 1536d vector, NOT raw content" },
      { id: "redis",      label: "Redis Pub/Sub",      type: "cache",    x: 72, y: 58, status: "OPERATIONAL", tooltip: "channel sse:<userId> — fan-out to Set<Response>" },
      { id: "sse",        label: "SSE → Tabs",         type: "client",   x: 88, y: 42, status: "OPERATIONAL", tooltip: "Auto-reconnect, HTTP/2, no WS handshake" },
    ],
    connections: [
      { from: "client",   to: "api",      protocol: "HTTP" },
      { from: "api",      to: "scrapeQ",  protocol: "DISPATCH" },
      { from: "scrapeQ",  to: "s3",       protocol: "S3 PUT" },
      { from: "scrapeQ",  to: "enrichQ",  protocol: "CHAIN" },
      { from: "enrichQ",  to: "llm",      protocol: "REST" },
      { from: "enrichQ",  to: "embed",    protocol: "REST" },
      { from: "enrichQ",  to: "mongo",    protocol: "WRITE" },
      { from: "mongo",    to: "redis",    protocol: "PUBLISH" },
      { from: "redis",    to: "sse",      protocol: "FAN-OUT" },
      { from: "sse",      to: "client",   protocol: "SSE" },
      { from: "s3",       to: "enrichQ",  protocol: "FETCH" },
    ],
    endpoints: [
      {
        method: "POST", path: "/api/v1/content",
        description: "Submit URL/text — returns 202, triggers async scrape + enrich pipeline",
        requestBody: { url: "https://kafka.apache.org/intro", type: "url" },
        response: { success: true, contentId: "64f3a2b1", status: "queued", message: "Processing started" },
        statusCode: 202, latency: 18,
      },
      {
        method: "GET", path: "/api/v1/content/search",
        description: "Semantic search over 1536d embeddings with cosine similarity threshold 0.26",
        response: { results: [{ id: "64f3a2b1", title: "Kafka Architecture Deep Dive", score: 0.74, preview: "Kafka is a distributed event streaming platform..." }], total: 3 },
        statusCode: 200, latency: 182,
      },
      {
        method: "GET", path: "/api/v1/events",
        description: "SSE stream — server pushes content:enriched events in real-time",
        response: { event: "content:enriched", data: { contentId: "64f3a2b1", status: "enriched", summary: "..." } },
        statusCode: 200, latency: 2,
      },
      {
        method: "POST", path: "/api/v1/ai/chat",
        description: "Streaming AI chat grounded in your saved knowledge base",
        requestBody: { message: "What do I know about Kafka?", stream: true },
        response: { stream: "text/event-stream", model: "groq-llama3.3", groundedIn: 4 },
        statusCode: 200, latency: 340,
      },
      {
        method: "GET", path: "/api/v1/ai/digest",
        description: "Generate daily digest of recently saved content",
        response: { digest: "Today you saved 3 items about distributed systems...", itemCount: 3 },
        statusCode: 200, latency: 620,
      },
      {
        method: "POST", path: "/api/v1/signup",
        description: "Register a new user",
        requestBody: { email: "user@example.com", password: "string" },
        response: { userId: "69baf797", token: "eyJhbGc...", expiresIn: 86400 },
        statusCode: 201, latency: 45,
      },
      {
        method: "POST", path: "/api/v1/brain/share",
        description: "Generate a shareable read-only link for your knowledge brain",
        requestBody: { userId: "69baf797" },
        response: { shareLink: "abc123xyz", url: "/api/v1/brain/abc123xyz", expiresAt: null },
        statusCode: 200, latency: 12,
      },
      {
        method: "DELETE", path: "/api/v1/content/:id",
        description: "Delete content item and associated S3 object + vector",
        response: { deleted: true, s3Cleaned: true, vectorRemoved: true },
        statusCode: 200, latency: 38,
      },
    ],
    engineeringDecisions: [
      {
        title: "BullMQ + Redis for async pipeline",
        reason: "POST /content returns 202 in <50ms. Scraping takes 5–10s — never block the HTTP thread. BullMQ gives retry with exponential backoff (2s→4s→8s). Workers run concurrency: 3 for scraper, 2 for enrichment. stalledInterval:60000 prevents stale-lock requeue."
      },
      {
        title: "SSE over WebSockets",
        reason: "All communication is server→client only. SSE works over HTTP/2, auto-reconnects natively, no handshake overhead. Multiple tabs: Redis pub/sub fan-out to Set<Response> per user. One Redis channel per userId."
      },
      {
        title: "S3 for raw content",
        reason: "MongoDB has a 16MB document limit. Articles can be 500KB–2MB of text. S3 stores the bulk; MongoDB stores only the S3 key (string). Enrichment worker fetches from S3 — clean separation of concerns."
      },
      {
        title: "OpenAI embeddings over Gemini",
        reason: "Gemini baseline similarity too high (0.45–0.65 for unrelated content). OpenAI gives clean separation (0.05–0.15 unrelated, 0.3–0.8 related). Threshold 0.26 works reliably with OpenAI 1536d vectors."
      },
    ],
    challenges: [
      {
        title: "BullMQ + IORedis type conflict",
        detail: "BullMQ bundles its own ioredis internally. TypeScript error: cannot assign IORedis to ConnectionOptions. Fix: Pass plain config object (bullMQRedisOptions) not an IORedis instance. Lesson: Always check bundled dependencies before passing instances."
      },
      {
        title: "Semantic search returning wrong results",
        detail: "Gemini embeddings compress similarity into a narrow range. All documents scored 0.47–0.62 regardless of relevance. Fix: Switched to OpenAI embeddings + threshold 0.26. Lesson: Embedding model quality directly determines search quality."
      },
      {
        title: "Jobs completing twice (double processing)",
        detail: "BullMQ default lock duration 30s. Slow Groq API calls exceeded lock → job considered stalled → requeued. Fix: stalledInterval: 60000, lockDuration: 120000. Lesson: Lock duration must exceed worst-case job execution time."
      },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────────
  //  2. AI ASSISTANT BACKEND
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: "ai-assistant-backend",
    name: "AI Assistant Backend",
    slug: "ai-assistant-backend",
    status: "OPERATIONAL",
    description: "Distributed event-driven AI backend (production @ VISCR AI). Processes 3K–5K messages/day with 700+ concurrent sessions at <50ms p99. Exactly-once delivery via idempotent consumers + DLQs. Zero message loss in production.",
    techStack: ["Node.js", "Kafka", "Redis", "Temporal", "PostgreSQL", "Docker"],
    scale: "3K–5K messages/day",
    concurrency: "700+ sessions",
    latency: "<50ms p99",
    uptime: "99.87%",
    metrics: { rps: 58, activeUsers: 712, p50: 22, p95: 44, p99: 49, errorRate: 0.01 },
    extraMetrics: {
      "Messages/day":          "3,000 – 5,000",
      "Concurrent sessions":   "700+",
      "Latency p99":           "<50ms",
      "Message loss":          "0 (zero in production)",
      "Kafka partitions":      "Optimised for throughput",
      "Cache hit rate":        "~78%",
      "DLQ rate":              "<0.1%",
    },
    nodes: [
      { id: "client",     label: "API Client",         type: "client",   x: 4,  y: 42, status: "OPERATIONAL", tooltip: "Mobile / Web client" },
      { id: "gateway",    label: "API Gateway",         type: "gateway",  x: 18, y: 42, status: "OPERATIONAL", tooltip: "Auth + rate limiting" },
      { id: "producer",   label: "Kafka Producer",      type: "service",  x: 32, y: 25, status: "OPERATIONAL", tooltip: "Partitioned by session_id for ordering" },
      { id: "topics",     label: "Kafka Topics",        type: "queue",    x: 48, y: 25, status: "OPERATIONAL", tooltip: "msg-inbound, msg-processed, dlq" },
      { id: "consumer",   label: "Idempotent Consumer", type: "service",  x: 64, y: 25, status: "OPERATIONAL", tooltip: "Dedup by msg_id — exactly-once guarantee" },
      { id: "redis",      label: "Redis Cache",         type: "cache",    x: 48, y: 58, status: "OPERATIONAL", tooltip: "LRU session cache — 78% hit rate, TTL 3600s" },
      { id: "temporal",   label: "Temporal Engine",     type: "service",  x: 64, y: 58, status: "OPERATIONAL", tooltip: "Runtime context-aware workflow execution" },
      { id: "ai",         label: "AI Service",          type: "external", x: 80, y: 38, status: "OPERATIONAL", tooltip: "LLM inference — excluded from p99 SLA" },
      { id: "dlq",        label: "DLQ",                 type: "queue",    x: 80, y: 62, status: "OPERATIONAL", tooltip: "Poison pill isolation — never blocks main consumer" },
    ],
    connections: [
      { from: "client",   to: "gateway",  protocol: "HTTPS" },
      { from: "gateway",  to: "producer", protocol: "HTTP" },
      { from: "producer", to: "topics",   protocol: "PRODUCE" },
      { from: "topics",   to: "consumer", protocol: "CONSUME" },
      { from: "consumer", to: "redis",    protocol: "GET/SET" },
      { from: "consumer", to: "temporal", protocol: "SIGNAL" },
      { from: "temporal", to: "ai",       protocol: "RPC" },
      { from: "consumer", to: "dlq",      protocol: "ON FAIL" },
      { from: "ai",       to: "gateway",  protocol: "STREAM" },
    ],
    endpoints: [
      {
        method: "POST", path: "/api/v1/messages",
        description: "Ingest message — Kafka produced, exactly-once via idempotent consumer",
        requestBody: { sessionId: "sess_701", userId: "u_4421", message: "string", msgId: "a7f3-uuid" },
        response: { queued: true, msgId: "a7f3-uuid", partition: 2, offset: 18420 },
        statusCode: 202, latency: 47,
      },
      {
        method: "GET", path: "/api/v1/sessions/:id",
        description: "Fetch session state from Redis cache (78% hit rate)",
        response: { sessionId: "sess_701", messages: 42, cacheHit: true, latency: "2ms" },
        statusCode: 200, latency: 4,
      },
      {
        method: "GET", path: "/api/v1/health/kafka",
        description: "Kafka consumer lag + broker heartbeat",
        response: { brokers: ["kafka-1", "kafka-2", "kafka-3"], consumerLag: 0, dlqSize: 0 },
        statusCode: 200, latency: 8,
      },
    ],
    engineeringDecisions: [
      {
        title: "Kafka over RabbitMQ",
        reason: "High throughput (5K msgs/day with burst capacity). Partitioned topics enable parallel processing at scale. Replay capability — reprocess from any offset on failure. Persistent log — messages survive consumer crashes. RabbitMQ would lose unacked messages on crash."
      },
      {
        title: "Exactly-once delivery design",
        reason: "AI assistant cannot process the same message twice. Duplicate = double billing + broken conversation state. Idempotent consumers + DLQs = zero message loss guarantee. DLQ captures poison pills without blocking the main pipeline."
      },
      {
        title: "Redis caching for sessions",
        reason: "Session state needs <5ms reads. 700+ concurrent sessions = heavy DB load without cache. LRU eviction keeps hot sessions in memory. ~78% cache hit rate reduces AI service calls significantly. TTL 3600s auto-expires stale sessions."
      },
      {
        title: "Temporal workflow engine",
        reason: "Replaced static DAG path splitting with runtime context-aware execution. Supports deterministic multi-parent merges, dynamic branching, and nested workflows. Result: ~40% automation correctness improvement, 2× supported workflow patterns."
      },
    ],
    challenges: [
      {
        title: "Race conditions in concurrent session updates",
        detail: "700+ sessions updating state simultaneously. Risk: lost updates, stale reads, corrupted state. Fix: Redis atomic operations + careful key design with versioned writes. Lesson: Shared mutable state at scale requires atomic primitives."
      },
      {
        title: "Exactly-once delivery in distributed system",
        detail: "Network failures cause duplicate message delivery by default. Fix: Idempotent consumer with deduplication by msg_id. DLQ for unprocessable messages — never blocks the main consumer. Lesson: At-least-once is the default; exactly-once requires explicit design."
      },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────────
  //  3. EZDOCS
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: "ezdocs",
    name: "ezDocs",
    slug: "ezdocs",
    status: "OPERATIONAL",
    description: "Real-time collaborative document editor built on the MERN stack with Socket.io. Operational Transform-like conflict resolution, JWT-gated ownership, and debounced write batching to minimise DB writes.",
    techStack: ["MongoDB", "Express.js", "React.js", "Node.js", "Socket.io", "JWT"],
    scale: "Multi-user concurrent editing",
    latency: "<30ms broadcast",
    uptime: "99.8%",
    metrics: { rps: 12, activeUsers: 48, p50: 8, p95: 22, p99: 28, errorRate: 0.00 },
    extraMetrics: {
      "Session retention improvement": "+20%",
      "Auto-save interval":            "Debounced 500ms",
      "Conflict resolution":           "OT-style cursor reconciliation",
      "Auth":                          "JWT-gated document ownership",
    },
    nodes: [
      { id: "clientA",  label: "Client A",          type: "client",   x: 4,  y: 22, status: "OPERATIONAL", tooltip: "Collaborator 1" },
      { id: "clientB",  label: "Client B",          type: "client",   x: 4,  y: 62, status: "OPERATIONAL", tooltip: "Collaborator 2" },
      { id: "socketio", label: "Socket.io Server",  type: "service",  x: 30, y: 42, status: "OPERATIONAL", tooltip: "Room-based namespacing — one room per document" },
      { id: "ot",       label: "OT Engine",         type: "service",  x: 54, y: 28, status: "OPERATIONAL", tooltip: "Transforms concurrent deltas to prevent conflicts" },
      { id: "auth",     label: "JWT Auth",          type: "service",  x: 54, y: 58, status: "OPERATIONAL", tooltip: "Validates document ownership before join" },
      { id: "debounce", label: "Debounce Writer",   type: "service",  x: 72, y: 28, status: "OPERATIONAL", tooltip: "Batches writes — only persists after 500ms inactivity" },
      { id: "mongo",    label: "MongoDB",           type: "database", x: 88, y: 42, status: "OPERATIONAL", tooltip: "Persists document snapshots, not every keystroke" },
    ],
    connections: [
      { from: "clientA",  to: "socketio", protocol: "WSS" },
      { from: "clientB",  to: "socketio", protocol: "WSS" },
      { from: "socketio", to: "auth",     protocol: "JWT" },
      { from: "socketio", to: "ot",       protocol: "DELTA" },
      { from: "ot",       to: "socketio", protocol: "BROADCAST" },
      { from: "socketio", to: "debounce", protocol: "EVENT" },
      { from: "debounce", to: "mongo",    protocol: "WRITE" },
      { from: "mongo",    to: "socketio", protocol: "LOAD" },
    ],
    endpoints: [
      {
        method: "GET", path: "/api/documents/:id",
        description: "Load document content — JWT auth required",
        response: { id: "doc_4421", content: "# My Document...", version: 47, collaborators: 2 },
        statusCode: 200, latency: 14,
      },
      {
        method: "POST", path: "/api/documents",
        description: "Create a new document (owner assigned from JWT)",
        requestBody: { title: "Meeting Notes" },
        response: { id: "doc_5512", title: "Meeting Notes", ownerId: "u_102", shareToken: "xyz" },
        statusCode: 201, latency: 22,
      },
    ],
    engineeringDecisions: [
      {
        title: "Debounced write batching",
        reason: "Naive approach: write to DB on every keystroke. Problem: 10 users typing = hundreds of writes/second. Fix: Debounce — only write after 500ms of inactivity. Result: 90%+ reduction in DB writes under concurrent editing."
      },
      {
        title: "Socket.io rooms for isolation",
        reason: "Isolates document namespaces — changes only broadcast to same document room. Scales to multiple documents without cross-contamination. Built-in room management simplifies join/leave/broadcast logic significantly."
      },
    ],
    challenges: [
      {
        title: "Concurrent edit conflicts",
        detail: "Two users inserting at the same cursor position caused split-brain state. Fixed with OT-style delta transformation — each delta specifies retain, insert, and delete operations that compose correctly."
      },
      {
        title: "Reconnection state sync",
        detail: "On WS drop, client state diverged from server. Implemented version-number based catch-up: client sends last known version on reconnect, server replays missing deltas."
      },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────────
  //  4. RAPIDREST
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: "rapidrest",
    name: "RapidREST CLI",
    slug: "rapidrest",
    status: "OPERATIONAL",
    description: "Published npm CLI tool that scaffolds production-ready Express.js + MongoDB projects in <3 seconds. Adopted by 300+ developers. Enforces MVC structure with CRUD routes, Mongoose models, env config, and middleware setup.",
    techStack: ["Node.js", "Commander.js", "Mongoose", "npm"],
    scale: "300+ developers",
    latency: "<3s scaffold",
    uptime: "npm · always available",
    metrics: { rps: 0, activeUsers: 300, p50: 0, p95: 0, p99: 0, errorRate: 0.00 },
    extraMetrics: {
      "npm downloads":      "300+ developers adopted",
      "Boilerplate saved":  "~80% reduction",
      "Generation time":    "<3 seconds for full project scaffold",
      "Generated":          "folder structure, CRUD routes, env config, Mongoose models",
    },
    nodes: [
      { id: "cli",       label: "CLI Input",           type: "client",   x: 4,  y: 42, status: "OPERATIONAL", tooltip: "rapidrest init my-project" },
      { id: "commander", label: "Commander.js",        type: "gateway",  x: 24, y: 42, status: "OPERATIONAL", tooltip: "Arg parser — auto-generates --help" },
      { id: "template",  label: "Template Engine",     type: "service",  x: 46, y: 28, status: "OPERATIONAL", tooltip: "Opinionated MVC: routes/controllers/models" },
      { id: "fs",        label: "File System Writer",  type: "service",  x: 46, y: 58, status: "OPERATIONAL", tooltip: "Writes all files atomically" },
      { id: "npm",       label: "npm install",         type: "external", x: 68, y: 42, status: "OPERATIONAL", tooltip: "Installs express, mongoose, dotenv" },
      { id: "project",   label: "Generated Project",   type: "database", x: 88, y: 42, status: "OPERATIONAL", tooltip: "Ready-to-run Express + MongoDB project" },
    ],
    connections: [
      { from: "cli",      to: "commander", protocol: "ARGV" },
      { from: "commander", to: "template", protocol: "CONFIG" },
      { from: "commander", to: "fs",       protocol: "CONFIG" },
      { from: "template", to: "fs",        protocol: "RENDER" },
      { from: "fs",       to: "npm",       protocol: "EXEC" },
      { from: "npm",      to: "project",   protocol: "INSTALL" },
    ],
    endpoints: [
      {
        method: "GET", path: "rapidrest init <name>",
        description: "Scaffold a new Express + MongoDB project with full MVC structure",
        response: { files: ["server.js", "src/routes/user.routes.js", "src/models/user.model.js", "src/controllers/user.controller.js", ".env.example"], time: "2.8s" },
        statusCode: 200, latency: 2800,
      },
      {
        method: "POST", path: "rapidrest generate route <name>",
        description: "Add a new CRUD route + controller + model to existing project",
        response: { generated: ["routes/product.routes.js", "controllers/product.controller.js", "models/product.model.js"] },
        statusCode: 200, latency: 400,
      },
    ],
    engineeringDecisions: [
      {
        title: "Commander.js for arg parsing",
        reason: "Industry standard for Node.js CLI argument parsing. Declarative command definition, auto-generates --help. Supports subcommands cleanly (init, generate, add). Minimal footprint, battle-tested in 1000s of npm packages."
      },
      {
        title: "Opinionated MVC structure",
        reason: "Developers waste hours debating folder structure on new projects. RapidREST enforces routes/controllers/models/middlewares convention. Convention over configuration — get to feature work faster. 300+ developers validated the approach."
      },
    ],
    challenges: [
      {
        title: "Cross-platform path handling",
        detail: "Windows uses backslashes; Unix uses forward slashes. Used Node.js path.join() throughout to ensure generated paths work on all platforms without manual escaping."
      },
      {
        title: "Template variable injection",
        detail: "Simple string replacement was fragile for nested templates. Implemented a micro-template engine with {{VAR}} syntax and a context object — cleaner and extensible to new templates."
      },
    ],
  },
];

export const SYSTEM_MAP = Object.fromEntries(SYSTEMS.map(s => [s.slug, s]));
