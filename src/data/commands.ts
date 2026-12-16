// ═══════════════════════════════════════════
//  TERMINAL COMMAND DEFINITIONS — Saptadeep Sen
// ═══════════════════════════════════════════

export type CommandResult =
  | { type: "text"; lines: string[] }
  | { type: "view"; view: "about" | "skills" | "projects" | "experience" | "monitor" | "api" | "dashboard"; payload?: string }
  | { type: "clear" }
  | { type: "error"; message: string }
  | { type: "download"; filename: string; url: string }
  | { type: "contact-form" }
  | { type: "theme"; mode: "crt" | "default" };

export interface Command {
  name: string;
  description: string;
  usage?: string;
}

export const COMMANDS: Command[] = [
  { name: "help",          description: "List all available commands" },
  { name: "whoami",        description: "Engineer identity banner" },
  { name: "about",         description: "Backend engineer profile" },
  { name: "skills",        description: "Tech stack and capabilities" },
  { name: "projects",      description: "List all deployed systems" },
  { name: "experience",    description: "Production systems operated" },
  { name: "achievements",  description: "Competitive programming & academic" },
  { name: "open <name>",   description: "Open system dashboard",  usage: "open second-brain" },
  { name: "monitor",       description: "Global monitoring dashboard" },
  { name: "api",           description: "API explorer interface" },
  { name: "resume",        description: "Download resume PDF" },
  { name: "contact",       description: "Contact info ('contact --send' to message)" },
  { name: "theme <mode>",  description: "Toggle CRT effect", usage: "theme crt | theme default" },
  { name: "clear",         description: "Clear terminal output" },
];

export const COMMAND_NAMES = [
  "help", "whoami", "about", "skills", "projects", "experience", "achievements",
  "open", "monitor", "api", "resume", "contact", "theme", "clear",
];

export const SYSTEM_SLUGS = [
  "second-brain",
  "ai-assistant-backend",
  "ezdocs",
  "rapidrest",
];

export const ABOUT_LINES = [
  "┌──────────────────────────────────────────────────────────────┐",
  "│  [PROFILE] Saptadeep Sen                                     │",
  "│  Software Development Engineer — Backend & GenAI             │",
  "└──────────────────────────────────────────────────────────────┘",
  "",
  "  [PROFILE]   Saptadeep Sen",
  "  [LOCATION]  Bengaluru, Karnataka, India",
  "  [ROLE]      Software Development Engineer @ Reckonsys Tech Labs",
  "",
  "  [BIO]       Backend and GenAI engineer focused on distributed systems,",
  "              event-driven architecture, and production AI workflows.",
  "              Built messaging infrastructure for 1,000+ concurrent",
  "              sessions at <50ms p99. At Reckonsys, building an enterprise",
  "              GenAI assistant (1,200+ users), creator-brand marketplace",
  "              (500+ users), and B2B order management platform.",
  "",
  "  [EDUCATION] Jadavpur University",
  "              B.E. Electronics & Telecommunication Engineering (2020–2024)",
  "              CGPA: 8.53",
  "",
  "  [COMPETITIVE] LeetCode Knight (max rating: 1979)",
  "                GATE 2025 CS — AIR 580 / ~1,70,000 (top 0.34%)",
  "",
  "  [LINKS]     github   : github.com/Saptadeep717",
  "              email    : sen.saptadeep14@gmail.com",
  "              linkedin : linkedin.com/in/saptadeep-sen-a83b1a206",
  "",
  "  >> type 'skills' to view tech stack",
  "  >> type 'projects' to list all systems",
  "  >> type 'achievements' for competitive programming stats",
];

export const SKILLS_LINES = [
  "> loading system modules...",
  "",
  "  [LANGUAGES]      Python, TypeScript, JavaScript, Go, C++, SQL, Bash",
  "",
  "  [BACKEND]        Node.js, Express.js, Django, FastAPI, GraphQL, REST,",
  "                   Kafka, Temporal, Celery, BullMQ, Microservices",
  "",
  "  [AI / GENAI]     LLM tool-calling agents, RAG, Vector DBs,",
  "                   Azure AI Foundry, OpenAI, Claude, Gemini, Mistral, Llama",
  "",
  "  [CLOUD & DATA]   AWS (EC2, ECR, S3, SES, SSM), Docker, Nginx, Linux,",
  "                   PostgreSQL, MySQL, MongoDB, Redis",
  "",
  "> all modules loaded successfully.",
];

export const PROJECTS_LINES = [
  "$ querying system registry...",
  "",
  "  REGISTERED SYSTEMS [4 DEPLOYED]",
  "",
  "  [System] second-brain          → AI-powered personal knowledge management",
  "  [System] ai-assistant-backend  → Distributed event-driven AI backend (production)",
  "  [System] ezdocs                → Real-time collaborative document editor",
  "  [System] rapidrest             → npm CLI scaffolding tool (300+ developers)",
  "",
  "  Run: open <system-name> to explore architecture and metrics",
  "  Example: open second-brain",
];

export const EXPERIENCE_LINES = [
  "$ loading production_ops.log...",
  "",
  "  ╔══════════════════════════════════════════════════════════════╗",
  "  ║  PRODUCTION SYSTEMS OPERATED                                 ║",
  "  ╚══════════════════════════════════════════════════════════════╝",
  "",
  "  [ACTIVE] Software Development Engineer @ Reckonsys Tech Labs",
  "           Feb 2026 – Present",
  "",
  "    ► Enterprise GenAI Assistant — 1,200+ users",
  "      Stack:      Python, FastAPI, Azure AI Foundry, GPT-4, Claude, Gemini,",
  "                  Microsoft Graph",
  "      Built:      One chat interface across SharePoint, HRMS, SAP, Power BI",
  "                  21 HR agent workflows; invoice OCR pre-fills claims",
  "      Security:   Enforced SharePoint ACLs at query time",
  "      Retrieval:  Sharded corpus + merged 8 parallel searches to bypass",
  "                  Gemini File Search's 13s retrieval limit",
  "",
  "    ► Creator-Brand Marketplace — 500+ users",
  "      Stack:      Django, Next.js, PostgreSQL, Redis, Celery, Docker, AWS",
  "      Built:      JWT refresh rotation, rate-limited OTP, Argon2, OAuth 2.0,",
  "                  OIDC, RBAC, FSM campaign workflows, PostgreSQL FTS, S3",
  "      Reliability: HMAC-verified idempotent Phyllo webhooks + deduplication",
  "      Efficiency: Cut Next.js memory ~825MB → ~97MB; image ~1.15GB → ~356MB",
  "",
  "    ► B2B Order Management Platform",
  "      Pattern:    FSM order lifecycle with line-item approvals",
  "      Matching:   Celery-computed, Redis-cached supplier scoring",
  "      Reliability: Async notifications with exponential backoff + DLQ",
  "",
  "  ─────────────────────────────────────────────────────────────",
  "",
  "  [PREV]   Software R&D Engineer @ VISCR AI",
  "           Jul 2025 – Feb 2026",
  "",
  "    ► Event-Driven AI Messaging Backend (Node.js + Kafka)",
  "      Scale:      1,000+ concurrent sessions",
  "      Latency:    <50ms p99; reduced chat latency 20% with async persistence",
  "      Recovery:   Idempotent DLQ recovery",
  "",
  "    ► Temporal Workflow Orchestration Engine",
  "      Before:     Linear-only static DAG engine failed on complex graphs",
  "      After:      Runtime context-aware execution with multi-parent merges",
  "                  and dynamic branching; complex workflows now run",
  "",
  "    ► NLP Classifier + RAG Pipelines",
  "      Classifier: Model parallelization raised throughput 25%, cut compute 15%",
  "      Models:     Integrated Llama, Mistral, and BART into RAG pipelines",
  "",
  "  ─────────────────────────────────────────────────────────────",
  "",
  "  [PREV]   Research Intern @ IIT Patna",
  "           Jun 2023 – Apr 2024",
  "",
  "    ► Synthetic Data + Knowledge Distillation",
  "      Result:     Cut model training time 60%; BERT NLP scores +6–7%",
  "                  Memory-based GNN distillation improved accuracy 9–10%",
  "",
  "  >> metrics and outcomes above are drawn from the supplied resume",
];

export const ACHIEVEMENTS_LINES = [
  "$ cat /etc/achievements.conf",
  "",
  "  [COMPETITIVE PROGRAMMING]",
  "  └── LeetCode Knight    Max rating: 1979",
  "",
  "  [ACADEMIC]",
  "  └── GATE 2025 (CS)     AIR 580 / ~1,70,000 (top 0.34%)",
  "",
  "  [EDUCATION]",
  "  └── Jadavpur University — B.E. E&TCE (2020–2024) — CGPA: 8.53",
];

export const CONTACT_LINES = [
  "$ cat /etc/contact.conf",
  "",
  "  GITHUB    : github.com/Saptadeep717",
  "  EMAIL     : sen.saptadeep14@gmail.com",
  "  LINKEDIN  : linkedin.com/in/saptadeep-sen-a83b1a206",
  "  LOCATION  : Bengaluru, Karnataka, India",
  "",
  "  STATUS    : Open to backend engineering / distributed systems roles",
  "  PREF      : Kafka · Redis · Node.js · System Design · APIs",
  "",
  "  Response SLA: <24h",
  "",
  "  >> run 'contact --send' to compose a message in-terminal",
];

export const RESUME_LINES = [
  "$ locate resume.pdf",
  "  /usr/share/docs/saptadeep_sen_resume.pdf",
  "",
  "  [MANIFEST]",
  "  Name     : Saptadeep Sen",
  "  Role     : Backend Engineer — Distributed Systems",
  "  Updated  : 2025",
  "",
  "  >> downloading saptadeep_sen_resume.pdf ...",
  "  >> [OK] transfer complete — check your downloads",
];

export const WHOAMI_LINES = [
  "  ███████╗ █████╗ ██████╗ ████████╗ █████╗ ██████╗ ███████╗███████╗██████╗ ",
  "  ██╔════╝██╔══██╗██╔══██╗╚══██╔══╝██╔══██╗██╔══██╗██╔════╝██╔════╝██╔══██╗",
  "  ███████╗███████║██████╔╝   ██║   ███████║██║  ██║█████╗  █████╗  ██████╔╝",
  "  ╚════██║██╔══██║██╔═══╝    ██║   ██╔══██║██║  ██║██╔══╝  ██╔══╝  ██╔═══╝ ",
  "  ███████║██║  ██║██║        ██║   ██║  ██║██████╔╝███████╗███████╗██║     ",
  "  ╚══════╝╚═╝  ╚═╝╚═╝        ╚═╝   ╚═╝  ╚═╝╚═════╝ ╚══════╝╚══════╝╚═╝     ",
  "",
  "  uid=1000(saptadeep) gid=1000(engineers) groups=1000(engineers),27(distributed-sys),42(kafka),99(redis)",
  "  shell=/bin/bash · home=/home/saptadeep · location=Bengaluru, IN",
  "  role=Software Development Engineer @ Reckonsys Tech Labs",
  "  specialty=distributed systems · event-driven architecture · high-concurrency backends",
  "",
  "  >> type 'about' for full profile",
];

export const THEME_CRT_LINES = [
  "$ theme crt",
  "  [VFX] enabling CRT scanline + vignette overlay",
  "  [OK]  rendering at 60Hz refresh — phosphor green tube engaged",
  "  >> run 'theme default' to disable",
];

export const THEME_DEFAULT_LINES = [
  "$ theme default",
  "  [VFX] disabling CRT overlay",
  "  [OK]  flat panel mode restored",
];
