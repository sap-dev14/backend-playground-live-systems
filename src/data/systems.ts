// ═══════════════════════════════════════════
//  SYSTEM REGISTRY — Portfolio Data
// ═══════════════════════════════════════════

export type SystemStatus = "OPERATIONAL" | "DEGRADED" | "CRITICAL";

export interface ApiEndpoint {
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  path: string;
  description: string;
  requestBody?: Record<string, unknown>;
  response: Record<string, unknown>;
  statusCode: number;
  latency: number; // simulated ms
}

export interface ArchNode {
  id: string;
  label: string;
  type: "gateway" | "service" | "database" | "cache" | "queue" | "client" | "external";
  x: number; // percentage
  y: number; // percentage
  status: SystemStatus;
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
}

export const SYSTEMS: SystemData[] = [
  {
    id: "chat-system",
    name: "Real-Time Chat System",
    slug: "chat-system",
    status: "OPERATIONAL",
    description: "High-concurrency WebSocket cluster with horizontal scaling via Redis Pub/Sub. Handles 1000+ concurrent connections with fan-out message delivery.",
    techStack: ["Node.js", "Socket.IO", "Redis", "MongoDB", "Kafka", "Docker"],
    scale: "1000+ concurrent users",
    concurrency: "1000+ sessions",
    latency: "<40ms p99",
    uptime: "99.94%",
    metrics: { rps: 847, activeUsers: 1024, p50: 12, p95: 28, p99: 38, errorRate: 0.3 },
    nodes: [
      { id: "client",   label: "WS Client",    type: "client",   x: 5,  y: 40, status: "OPERATIONAL" },
      { id: "lb",       label: "Load Balancer", type: "gateway",  x: 20, y: 40, status: "OPERATIONAL" },
      { id: "ws1",      label: "WS Server 1",   type: "service",  x: 38, y: 20, status: "OPERATIONAL" },
      { id: "ws2",      label: "WS Server 2",   type: "service",  x: 38, y: 55, status: "OPERATIONAL" },
      { id: "redis",    label: "Redis Pub/Sub",  type: "cache",    x: 58, y: 37, status: "OPERATIONAL" },
      { id: "kafka",    label: "Kafka",          type: "queue",    x: 58, y: 65, status: "OPERATIONAL" },
      { id: "mongo",    label: "MongoDB",        type: "database", x: 78, y: 37, status: "OPERATIONAL" },
      { id: "consumer", label: "Msg Consumer",   type: "service",  x: 78, y: 65, status: "OPERATIONAL" },
    ],
    connections: [
      { from: "client",   to: "lb",       protocol: "WSS" },
      { from: "lb",       to: "ws1",      protocol: "WSS" },
      { from: "lb",       to: "ws2",      protocol: "WSS" },
      { from: "ws1",      to: "redis",    protocol: "PUBLISH" },
      { from: "ws2",      to: "redis",    protocol: "SUBSCRIBE" },
      { from: "ws1",      to: "kafka",    protocol: "PRODUCE" },
      { from: "ws1",      to: "mongo",    protocol: "WRITE" },
      { from: "kafka",    to: "consumer", protocol: "CONSUME" },
      { from: "consumer", to: "mongo",    protocol: "PERSIST" },
    ],
    endpoints: [
      {
        method: "POST", path: "/api/auth/login",
        description: "Authenticate user and return JWT + WS token",
        requestBody: { username: "string", password: "string" },
        response: { token: "eyJhbGc...", wsToken: "ws_7f3a...", expiresIn: 3600 },
        statusCode: 200, latency: 38,
      },
      {
        method: "GET", path: "/api/messages/:roomId",
        description: "Fetch paginated message history for room",
        response: { messages: [{ id: "msg_1", content: "Hello", userId: "u1", ts: 1714000000 }], cursor: "next_page_token", total: 4821 },
        statusCode: 200, latency: 15,
      },
      {
        method: "POST", path: "/api/rooms",
        description: "Create a new chat room",
        requestBody: { name: "string", type: "public|private", members: ["userId"] },
        response: { roomId: "room_abc123", createdAt: "2024-03-01T10:00:00Z" },
        statusCode: 201, latency: 22,
      },
      {
        method: "GET", path: "/api/rooms/:id/members",
        description: "Get active members in room",
        response: { members: [{ userId: "u1", status: "online", joinedAt: "2024-01-01" }], count: 47 },
        statusCode: 200, latency: 9,
      },
    ],
    engineeringDecisions: [
      { title: "Redis Pub/Sub for fan-out", reason: "Decouples WS servers horizontally. Any server can receive a message and broadcast to all subscribed connections — O(1) server lookup without sticky sessions." },
      { title: "Kafka for persistence pipeline", reason: "Async message persistence prevents write latency from blocking the WS response path. Consumers batch-insert to MongoDB with at-least-once delivery guarantees." },
      { title: "MongoDB for message storage", reason: "Document model maps naturally to message threads. Horizontal sharding on roomId allows linear scale as chat volume grows." },
    ],
    challenges: [
      { title: "Fan-out at scale", detail: "Naive fan-out caused N×M Redis publishes for large rooms. Solved with room-level channels and connection pooling per node." },
      { title: "Message ordering", detail: "Race condition between Kafka produce and WS delivery caused out-of-order messages. Resolved using vector clocks and client-side sequence numbers." },
      { title: "Reconnection state", detail: "On WS drop, clients missed messages. Implemented offset-based catch-up using Kafka consumer lag queries with a 60s TTL buffer." },
    ],
  },
  {
    id: "ai-assistant",
    name: "AI Assistant Backend",
    slug: "ai-assistant",
    status: "OPERATIONAL",
    description: "Multi-tenant LLM orchestration layer processing 3K–5K messages/day with streaming responses, context window management, and tool-calling pipeline.",
    techStack: ["Node.js", "Express", "OpenAI API", "Redis", "PostgreSQL", "Prisma", "Docker"],
    scale: "3K–5K msgs/day",
    concurrency: "700+ sessions",
    latency: "<50ms p99 (excl. LLM)",
    uptime: "99.87%",
    metrics: { rps: 124, activeUsers: 712, p50: 22, p95: 44, p99: 49, errorRate: 0.8 },
    nodes: [
      { id: "client",    label: "API Client",       type: "client",   x: 5,  y: 40, status: "OPERATIONAL" },
      { id: "gateway",   label: "API Gateway",       type: "gateway",  x: 20, y: 40, status: "OPERATIONAL" },
      { id: "auth",      label: "Auth Service",      type: "service",  x: 35, y: 15, status: "OPERATIONAL" },
      { id: "chat-svc",  label: "Chat Orchestrator", type: "service",  x: 38, y: 45, status: "OPERATIONAL" },
      { id: "ctx-mgr",   label: "Context Manager",   type: "service",  x: 55, y: 25, status: "OPERATIONAL" },
      { id: "tool-svc",  label: "Tool Router",       type: "service",  x: 55, y: 60, status: "OPERATIONAL" },
      { id: "redis",     label: "Redis Cache",        type: "cache",    x: 70, y: 25, status: "OPERATIONAL" },
      { id: "openai",    label: "OpenAI API",         type: "external", x: 72, y: 55, status: "OPERATIONAL" },
      { id: "postgres",  label: "PostgreSQL",         type: "database", x: 85, y: 40, status: "OPERATIONAL" },
    ],
    connections: [
      { from: "client",   to: "gateway",  protocol: "HTTPS" },
      { from: "gateway",  to: "auth",     protocol: "gRPC" },
      { from: "gateway",  to: "chat-svc", protocol: "HTTP" },
      { from: "chat-svc", to: "ctx-mgr",  protocol: "RPC" },
      { from: "chat-svc", to: "tool-svc", protocol: "RPC" },
      { from: "ctx-mgr",  to: "redis",    protocol: "GET/SET" },
      { from: "ctx-mgr",  to: "postgres", protocol: "READ" },
      { from: "tool-svc", to: "openai",   protocol: "STREAM" },
      { from: "chat-svc", to: "postgres", protocol: "WRITE" },
    ],
    endpoints: [
      {
        method: "POST", path: "/api/v1/chat/completions",
        description: "Stream LLM completion with tool-calling support",
        requestBody: { sessionId: "string", message: "string", tools: ["web_search", "calculator"] },
        response: { streamId: "str_xyz", model: "gpt-4o", usage: { promptTokens: 412, completionTokens: 198 } },
        statusCode: 200, latency: 48,
      },
      {
        method: "GET", path: "/api/v1/sessions/:id/history",
        description: "Retrieve conversation history with token usage",
        response: { messages: [{ role: "user", content: "...", ts: 1714000000 }], totalTokens: 18432 },
        statusCode: 200, latency: 18,
      },
      {
        method: "DELETE", path: "/api/v1/sessions/:id",
        description: "Terminate session and purge context from cache",
        response: { deleted: true, freedTokens: 8192 },
        statusCode: 200, latency: 11,
      },
    ],
    engineeringDecisions: [
      { title: "Redis for context window cache", reason: "LLM context must be rebuilt for every request. Caching the serialized context array in Redis reduces PostgreSQL reads by 94% and cuts orchestration latency." },
      { title: "Streaming via SSE", reason: "OpenAI streaming forwarded directly to clients via Server-Sent Events. Avoids buffering full responses — reduces TTFB from ~3s to ~200ms perceived." },
      { title: "Tool-calling router pattern", reason: "Separating tool dispatch into its own service allows independent scaling and clean retry logic without polluting the main orchestration loop." },
    ],
    challenges: [
      { title: "Context window overflow", detail: "Long sessions exceeded GPT-4's 128k limit. Built a summarization pipeline that compresses older messages using GPT-3.5-turbo at 1/10th the cost." },
      { title: "Rate limit cascades", detail: "OpenAI 429s during peak caused user-visible errors. Implemented exponential backoff queue with per-tenant rate budgets and graceful degradation." },
      { title: "Prompt injection attacks", detail: "Users attempted to override system prompts. Added semantic similarity scoring against known injection patterns before forwarding to LLM." },
    ],
  },
  {
    id: "contest-tracker",
    name: "Contest Tracker",
    slug: "contest-tracker",
    status: "OPERATIONAL",
    description: "Aggregation service that polls multiple competitive programming platforms, normalizes contest data, and delivers real-time notifications.",
    techStack: ["Node.js", "Express", "MongoDB", "Redis", "Cron", "Docker"],
    scale: "500+ active users",
    latency: "<20ms p99",
    uptime: "99.99%",
    metrics: { rps: 42, activeUsers: 498, p50: 8, p95: 14, p99: 19, errorRate: 0.1 },
    nodes: [
      { id: "client",   label: "Web Client",     type: "client",   x: 5,  y: 40, status: "OPERATIONAL" },
      { id: "api",      label: "REST API",        type: "gateway",  x: 22, y: 40, status: "OPERATIONAL" },
      { id: "poller",   label: "Platform Poller", type: "service",  x: 40, y: 20, status: "OPERATIONAL" },
      { id: "notifier", label: "Notifier",        type: "service",  x: 40, y: 60, status: "OPERATIONAL" },
      { id: "redis",    label: "Redis Cache",      type: "cache",    x: 60, y: 30, status: "OPERATIONAL" },
      { id: "mongo",    label: "MongoDB",          type: "database", x: 78, y: 40, status: "OPERATIONAL" },
      { id: "cf",       label: "Codeforces API",   type: "external", x: 60, y: 65, status: "OPERATIONAL" },
    ],
    connections: [
      { from: "client",   to: "api",      protocol: "HTTP" },
      { from: "api",      to: "redis",    protocol: "READ" },
      { from: "api",      to: "mongo",    protocol: "READ" },
      { from: "poller",   to: "cf",       protocol: "HTTP" },
      { from: "poller",   to: "redis",    protocol: "WRITE" },
      { from: "poller",   to: "mongo",    protocol: "UPSERT" },
      { from: "notifier", to: "mongo",    protocol: "READ" },
    ],
    endpoints: [
      {
        method: "GET", path: "/api/contests",
        description: "Get all upcoming contests with optional platform filter",
        response: { contests: [{ id: "cf_1910", platform: "Codeforces", name: "Round 910", startsAt: "2024-03-10T17:35:00Z", duration: 7200 }], total: 24 },
        statusCode: 200, latency: 8,
      },
      {
        method: "POST", path: "/api/reminders",
        description: "Subscribe to contest reminder",
        requestBody: { contestId: "string", userId: "string", minutesBefore: 30 },
        response: { reminderId: "rem_abc", scheduled: true },
        statusCode: 201, latency: 12,
      },
    ],
    engineeringDecisions: [
      { title: "Redis TTL-based caching", reason: "Contest data changes infrequently. Cache with 5-min TTL reduces external API calls by 98%, staying well within rate limits." },
      { title: "Cron-based polling", reason: "Webhooks unavailable on target platforms. Polling every 10 minutes with delta detection minimizes both API usage and notification latency." },
    ],
    challenges: [
      { title: "Platform rate limits", detail: "Codeforces enforces 5 req/2s. Implemented token bucket rate limiter per platform with jitter to prevent thundering herd on cron tick." },
      { title: "Data normalization", detail: "Each platform has inconsistent time formats and duration fields. Built an adapter layer that normalizes to ISO-8601 with UTC anchoring." },
    ],
  },
  {
    id: "edtech-platform",
    name: "EdTech Platform",
    slug: "edtech-platform",
    status: "OPERATIONAL",
    description: "Full-stack learning management system with course delivery, progress tracking, and live session scheduling for educational institutions.",
    techStack: ["Node.js", "Express", "MySQL", "Prisma", "Redis", "AWS S3", "Docker"],
    scale: "Multi-institution deployment",
    latency: "<60ms p99",
    uptime: "99.8%",
    metrics: { rps: 215, activeUsers: 1840, p50: 18, p95: 42, p99: 58, errorRate: 0.5 },
    nodes: [
      { id: "client",  label: "Student Portal",   type: "client",   x: 5,  y: 40, status: "OPERATIONAL" },
      { id: "api",     label: "API Server",        type: "gateway",  x: 22, y: 40, status: "OPERATIONAL" },
      { id: "course",  label: "Course Service",    type: "service",  x: 40, y: 20, status: "OPERATIONAL" },
      { id: "auth",    label: "Auth Service",      type: "service",  x: 40, y: 60, status: "OPERATIONAL" },
      { id: "redis",   label: "Session Cache",      type: "cache",    x: 58, y: 52, status: "OPERATIONAL" },
      { id: "mysql",   label: "MySQL",              type: "database", x: 78, y: 30, status: "OPERATIONAL" },
      { id: "s3",      label: "AWS S3",             type: "external", x: 58, y: 20, status: "OPERATIONAL" },
    ],
    connections: [
      { from: "client", to: "api",    protocol: "HTTPS" },
      { from: "api",    to: "course", protocol: "HTTP" },
      { from: "api",    to: "auth",   protocol: "HTTP" },
      { from: "auth",   to: "redis",  protocol: "SESSION" },
      { from: "course", to: "mysql",  protocol: "PRISMA" },
      { from: "course", to: "s3",     protocol: "S3 SDK" },
      { from: "auth",   to: "mysql",  protocol: "PRISMA" },
    ],
    endpoints: [
      {
        method: "GET", path: "/api/courses/:id/lessons",
        description: "Get all lessons for a course with progress state",
        response: { lessons: [{ id: "l1", title: "Intro", completed: true, videoUrl: "s3://..." }], progress: 0.42 },
        statusCode: 200, latency: 22,
      },
      {
        method: "POST", path: "/api/progress",
        description: "Update lesson completion status",
        requestBody: { lessonId: "string", userId: "string", completed: true, watchedSeconds: 1240 },
        response: { updated: true, courseProgress: 0.55 },
        statusCode: 200, latency: 15,
      },
    ],
    engineeringDecisions: [
      { title: "Prisma ORM with MySQL", reason: "Type-safe schema migrations critical for multi-institution data isolation. Prisma's generated client prevents SQL injection at the ORM layer." },
      { title: "S3 for video assets", reason: "Serving video through the application server creates bandwidth bottleneck. S3 + CloudFront CDN offloads static delivery entirely." },
    ],
    challenges: [
      { title: "Multi-tenancy isolation", detail: "Early design used shared tables with institutionId. Migrated to schema-per-tenant model to guarantee data isolation and simplify compliance." },
      { title: "Progress calculation at scale", detail: "Recalculating course progress on every event was O(n). Introduced a denormalized progress counter with event-sourced updates." },
    ],
  },
];

export const SYSTEM_MAP = Object.fromEntries(SYSTEMS.map(s => [s.slug, s]));
