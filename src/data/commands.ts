// ═══════════════════════════════════════════
//  TERMINAL COMMAND DEFINITIONS
// ═══════════════════════════════════════════

export type CommandResult =
  | { type: "text"; lines: string[] }
  | { type: "view"; view: "about" | "skills" | "projects" | "experience" | "monitor" | "api" | "dashboard"; payload?: string }
  | { type: "clear" }
  | { type: "error"; message: string }
  | { type: "download"; filename: string }
  | { type: "contact" };

export interface Command {
  name: string;
  description: string;
  usage?: string;
}

export const COMMANDS: Command[] = [
  { name: "help",        description: "List all available commands" },
  { name: "about",       description: "Backend engineer profile" },
  { name: "skills",      description: "Tech stack and capabilities" },
  { name: "projects",    description: "List all deployed systems" },
  { name: "experience",  description: "Production systems operated" },
  { name: "open <name>", description: "Open system dashboard",        usage: "open chat-system" },
  { name: "monitor",     description: "Global monitoring dashboard" },
  { name: "api",         description: "API explorer interface" },
  { name: "resume",      description: "View / download resume" },
  { name: "contact",     description: "Contact information" },
  { name: "clear",       description: "Clear terminal output" },
];

export const COMMAND_NAMES = [
  "help", "about", "skills", "projects", "experience",
  "open", "monitor", "api", "resume", "contact", "clear",
];

export const SYSTEM_SLUGS = ["chat-system", "ai-assistant", "contest-tracker", "edtech-platform"];

export const ABOUT_LINES = [
  "┌─────────────────────────────────────────────────────────┐",
  "│  SYSTEM_ARCHITECT // BACKEND ENGINEER                   │",
  "│  v2.4.0  [ACTIVE]                                       │",
  "└─────────────────────────────────────────────────────────┘",
  "",
  "  NAME     : Backend Engineer",
  "  ROLE     : Distributed Systems & API Infrastructure",
  "  RUNTIME  : Node.js (primary) | C++ (systems)",
  "",
  "  FOCUS AREAS:",
  "  ├── Distributed Systems Design",
  "  ├── Real-time Communication Protocols",
  "  ├── API Architecture & Performance",
  "  ├── Database Optimization & Caching",
  "  └── Containerization & Service Orchestration",
  "",
  "  CURRENTLY OPERATING: 4 production systems",
  "  SYSTEMS ONLINE: 4/4  ████████████ 100%",
  "",
  "  >> type 'skills' to view tech stack",
  "  >> type 'projects' to list all systems",
];

export const SKILLS_LINES = [
  "$ loading skills.cfg...",
  "",
  "  LANGUAGES",
  "  ├── C++          ██████████ expert",
  "  └── JavaScript   ██████████ expert",
  "",
  "  BACKEND RUNTIME",
  "  └── Node.js      ██████████ expert",
  "      ├── Express.js",
  "      ├── Socket.IO",
  "      └── REST / WebSocket APIs",
  "",
  "  DATABASES",
  "  ├── MongoDB       █████████░ advanced",
  "  ├── MySQL         ████████░░ advanced",
  "  ├── PostgreSQL    ████████░░ advanced",
  "  └── Redis         ██████████ expert",
  "      ├── Pub/Sub, Caching, Sessions",
  "      └── Rate Limiting, Leaderboards",
  "",
  "  MESSAGING & STREAMING",
  "  └── Apache Kafka  ████████░░ advanced",
  "      ├── Producer/Consumer APIs",
  "      └── Topic Partitioning",
  "",
  "  SYSTEM DESIGN CONCEPTS",
  "  ├── Distributed Systems",
  "  ├── Horizontal Scaling",
  "  ├── CAP Theorem & Consistency",
  "  ├── Rate Limiting (Token Bucket)",
  "  ├── Caching Strategies (Write-through, TTL)",
  "  └── Event-Driven Architecture",
  "",
  "  DEVOPS & TOOLING",
  "  ├── Docker         ████████░░ advanced",
  "  ├── Git / GitHub   ██████████ expert",
  "  ├── Prisma ORM     ████████░░ advanced",
  "  └── AWS (S3, EC2)  ███████░░░ intermediate",
  "",
  "  [42 packages loaded | 0 conflicts]",
];

export const PROJECTS_LINES = [
  "$ querying system registry...",
  "",
  "  REGISTERED SYSTEMS [4/4 ONLINE]",
  "",
  "  [PROD] chat-system        ● OPERATIONAL  1000+ concurrent users",
  "  [PROD] ai-assistant       ● OPERATIONAL  3K–5K msgs/day",
  "  [PROD] contest-tracker    ● OPERATIONAL  500+ active users",
  "  [PROD] edtech-platform    ● OPERATIONAL  multi-institution",
  "",
  "  >> run: open <system-name> to inspect",
  "  >> example: open chat-system",
];

export const EXPERIENCE_LINES = [
  "$ loading production_ops.log...",
  "",
  "  ═══════════════════════════════════════════════",
  "  [PRODUCTION SYSTEM]  AI Assistant Backend",
  "  ═══════════════════════════════════════════════",
  "  SCALE       : 3,000–5,000 messages/day",
  "  CONCURRENCY : 700+ simultaneous sessions",
  "  LATENCY     : <50ms p99 (excl. LLM inference)",
  "  INFRA       : Node.js + Redis + PostgreSQL",
  "  OPERATOR    : Sole backend architect",
  "  KEY OPS     : Context window management,",
  "                streaming SSE, tool-calling pipeline",
  "",
  "  ═══════════════════════════════════════════════",
  "  [PRODUCTION SYSTEM]  Real-Time Chat System",
  "  ═══════════════════════════════════════════════",
  "  SCALE       : 1,000+ concurrent WebSocket users",
  "  LATENCY     : <40ms p99 message delivery",
  "  INFRA       : Socket.IO + Redis Pub/Sub + Kafka",
  "  OPERATOR    : Lead backend engineer",
  "  KEY OPS     : Fan-out scaling, message ordering,",
  "                horizontal WS server cluster",
  "",
  "  ═══════════════════════════════════════════════",
  "  [PRODUCTION SYSTEM]  EdTech Platform",
  "  ═══════════════════════════════════════════════",
  "  SCALE       : Multi-institution deployment",
  "  INFRA       : Express + MySQL + Prisma + S3",
  "  KEY OPS     : Multi-tenancy isolation,",
  "                video delivery, progress tracking",
  "",
  "  ═══════════════════════════════════════════════",
  "  [PRODUCTION SYSTEM]  Contest Tracker",
  "  ═══════════════════════════════════════════════",
  "  SCALE       : 500+ daily active users",
  "  LATENCY     : <20ms p99 API responses",
  "  INFRA       : Node.js + Redis + MongoDB",
  "  KEY OPS     : Cross-platform polling,",
  "                rate-limit management, notifications",
  "",
  "  >> all systems currently operational",
  "  >> uptime: 99.87% rolling 30d",
];

export const CONTACT_LINES = [
  "$ cat /etc/contact.conf",
  "",
  "  GITHUB    : github.com/backend-engineer",
  "  EMAIL     : contact@backend.dev",
  "  LINKEDIN  : linkedin.com/in/backend-engineer",
  "",
  "  STATUS    : open to backend engineering roles",
  "  PREF      : distributed systems / infra / APIs",
  "",
  "  Response SLA: <24h",
];

export const RESUME_LINES = [
  "$ locate resume.pdf",
  "  /usr/share/docs/resume.pdf",
  "",
  "  [MANIFEST]",
  "  Filename : resume_backend_engineer.pdf",
  "  Size     : 184 KB",
  "  Updated  : 2024-03-01",
  "",
  "  >> [DOWNLOAD INITIATED]",
  "  >> resume_backend_engineer.pdf → local",
];
