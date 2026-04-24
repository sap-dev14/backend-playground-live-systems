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
  "│  Software Development Engineer — Backend & Distributed Sys  │",
  "└──────────────────────────────────────────────────────────────┘",
  "",
  "  [PROFILE]   Saptadeep Sen",
  "  [LOCATION]  Bengaluru, Karnataka, India",
  "  [ROLE]      Software Development Engineer @ Reckonsys Tech Labs",
  "",
  "  [BIO]       Backend engineer specialising in distributed systems,",
  "              event-driven architecture, and high-concurrency backend",
  "              infrastructure. Built production systems handling",
  "              700+ concurrent sessions at <50ms p99.",
  "              Currently working on B2B order management systems",
  "              and supplier recommendation engines at Reckonsys.",
  "",
  "  [EDUCATION] Jadavpur University",
  "              B.E. Electronics & Tele-Communication Engineering",
  "              CGPA: 8.53",
  "",
  "  [COMPETITIVE] LeetCode Knight (rating: 1946)",
  "                CodeChef 3★ (rating: 1640)",
  "                Ranked 66 / 20,000+ — Starter 189 (top 0.33%)",
  "                GATE 2025 CS — AIR 580 / ~1,70,000 (top 0.34%)",
  "                Top 5 Finalist — SERB-INAE Hackathon 2022",
  "",
  "  [LINKS]     github   : github.com/Saptadeep717",
  "              email    : saptadeep.sen14@gmail.com",
  "              linkedin : linkedin.com/in/saptadeep-sen",
  "",
  "  >> type 'skills' to view tech stack",
  "  >> type 'projects' to list all systems",
  "  >> type 'achievements' for competitive programming stats",
];

export const SKILLS_LINES = [
  "> loading system modules...",
  "",
  "  [LANGUAGES]      C++, Java, Python, JavaScript, TypeScript, SQL, Bash/Shell",
  "",
  "  [BACKEND]        Node.js, Express.js, Django, DRF, FastAPI",
  "",
  "  [DATABASES]      PostgreSQL, MySQL, MongoDB, Redis",
  "",
  "  [MESSAGING]      Kafka, RabbitMQ, Celery",
  "",
  "  [ORCHESTRATION]  Temporal (workflow engine), Kubernetes",
  "",
  "  [CLOUD & INFRA]  Docker, AWS, Git",
  "",
  "  [ORM/QUERY]      Prisma, Drizzle, Mongoose",
  "",
  "  [TESTING]        Jest",
  "",
  "  [FRONTEND]       React.js (secondary)",
  "",
  "  [CONCEPTS]       Distributed Systems, Event-Driven Architecture,",
  "                   Exactly-Once Delivery, CQRS, Rate Limiting,",
  "                   LRU Caching, Trie Structures, State Machines,",
  "                   Idempotent Consumers, DLQs, Workflow Orchestration",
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
  "           Since: Feb 2026",
  "",
  "    ► B2B Order Management System (Django)",
  "      Pattern:    State machine driven order lifecycle",
  "      Impact:     ~35% reduction in onboarding drop-off",
  "      Highlights: Configurable production schedule templates",
  "                  Granular line-item approval workflows",
  "                  ~30% reduction in order processing errors",
  "                  Partial SKU-level acceptance unblocked",
  "",
  "    ► Supplier Recommendation Engine",
  "      Algorithm:  Heuristic top-K with weighted multi-signal scoring",
  "      Signals:    Fulfillment rate, response time, pricing history",
  "      Impact:     Measurably improved RFQ match relevance",
  "",
  "  ─────────────────────────────────────────────────────────────",
  "",
  "  [PREV]   Software R&D Engineer @ VISCR AI",
  "           Jul 2025 – Feb 2026",
  "",
  "    ► Distributed AI Assistant Backend (Node.js + Kafka + Redis)",
  "      Scale:      3,000–5,000 messages/day",
  "      Sessions:   700+ concurrent",
  "      Latency:    <50ms p99",
  "      Delivery:   Exactly-once via idempotent consumers + DLQs",
  "      Result:     Zero message loss in production",
  "",
  "    ► Temporal Workflow Orchestration Engine",
  "      Before:     Static DAG path splitting",
  "      After:      Runtime context-aware execution model",
  "      Gains:      ~40% automation correctness improvement",
  "                  2x supported workflow patterns",
  "      Features:   Deterministic multi-parent merges",
  "                  Dynamic branching, nested workflows",
  "",
  "    ► Trie Node Suggestion Engine",
  "      Technique:  Trie structure + LRU caching",
  "      Impact:     ~45% reduction in lookup latency",
  "                  Resolved #1 reported UX issue (editor degradation)",
  "",
  "  ─────────────────────────────────────────────────────────────",
  "",
  "  [PREV]   Research Intern @ Jadavpur University Image Processing Lab",
  "           Apr 2022 – Apr 2024",
  "",
  "    ► Single-Image Deraining Algorithm (YOLO + StrongSORT)",
  "      Result:     ~5-6% improvement in detection accuracy",
  "                  State-of-the-art on benchmark datasets",
  "",
  "    ► Dehazing Pipeline",
  "      Result:     ~10% improvement in PSNR/SSIM metrics",
  "",
  "  ─────────────────────────────────────────────────────────────",
  "",
  "  [PREV]   SDE Intern @ Weebnation",
  "           Jun 2023 – Aug 2023",
  "",
  "    ► Mobile-first E-commerce Platform",
  "      Impact:     25–30% improvement in user engagement",
  "",
  "  >> all production systems currently operational",
];

export const ACHIEVEMENTS_LINES = [
  "$ cat /etc/achievements.conf",
  "",
  "  [COMPETITIVE PROGRAMMING]",
  "  ├── LeetCode Knight    Rating: 1946",
  "  ├── CodeChef 3★        Rating: 1640",
  "  │                      Ranked 66 / 20,000+ (top 0.33%) — Starter 189",
  "  └── Active on Codeforces, AtCoder",
  "",
  "  [ACADEMIC]",
  "  └── GATE 2025 (CS)     AIR 580 / ~1,70,000 (top 0.34%)",
  "",
  "  [HACKATHON]",
  "  └── SERB-INAE Hackathon 2022 — Top 5 Finalist",
  "",
  "  [EDUCATION]",
  "  └── Jadavpur University — B.E. ECE — CGPA: 8.53",
];

export const CONTACT_LINES = [
  "$ cat /etc/contact.conf",
  "",
  "  GITHUB    : github.com/Saptadeep717",
  "  EMAIL     : saptadeep.sen14@gmail.com",
  "  LINKEDIN  : linkedin.com/in/saptadeep-sen",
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
