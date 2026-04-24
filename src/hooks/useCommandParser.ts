import { useCallback } from "react";
import {
  CommandResult,
  ABOUT_LINES,
  SKILLS_LINES,
  PROJECTS_LINES,
  EXPERIENCE_LINES,
  ACHIEVEMENTS_LINES,
  CONTACT_LINES,
  RESUME_LINES,
  WHOAMI_LINES,
  THEME_CRT_LINES,
  THEME_DEFAULT_LINES,
  COMMANDS,
  SYSTEM_SLUGS,
} from "@/data/commands";

export function useCommandParser() {
  const parse = useCallback((raw: string): CommandResult => {
    const trimmed = raw.trim().toLowerCase();
    const parts = trimmed.split(/\s+/);
    const cmd = parts[0];
    const args = parts.slice(1);

    switch (cmd) {
      case "help": {
        const lines = [
          "$ man terminal",
          "",
          "  AVAILABLE COMMANDS",
          "  ─────────────────────────────────────────────────────",
          ...COMMANDS.map(c =>
            `  ${(c.usage || c.name).padEnd(28)} ${c.description}`
          ),
          "",
          "  TIP: use ↑ ↓ arrows to navigate history",
          "  TIP: press TAB to autocomplete commands",
          "  TIP: try 'whoami', 'theme crt', or 'contact --send'",
        ];
        return { type: "text", lines };
      }

      case "whoami":
        return { type: "text", lines: WHOAMI_LINES };

      case "about":
        return { type: "text", lines: ABOUT_LINES };

      case "skills":
        return { type: "text", lines: SKILLS_LINES };

      case "projects":
        return { type: "text", lines: PROJECTS_LINES };

      case "experience":
        return { type: "text", lines: EXPERIENCE_LINES };

      case "achievements":
        return { type: "text", lines: ACHIEVEMENTS_LINES };

      case "monitor":
        return { type: "view", view: "monitor" };

      case "api":
        return { type: "view", view: "api" };

      case "contact": {
        if (args[0] === "--send" || args[0] === "-s") {
          return { type: "contact-form" };
        }
        return { type: "text", lines: CONTACT_LINES };
      }

      case "resume":
        return {
          type: "download",
          filename: "saptadeep_sen_resume.pdf",
          url: "/saptadeep_sen_resume.pdf",
        };

      case "theme": {
        const mode = args[0];
        if (mode === "crt") return { type: "theme", mode: "crt" };
        if (mode === "default" || mode === "off") return { type: "theme", mode: "default" };
        return {
          type: "error",
          message: "theme: usage — theme crt | theme default",
        };
      }

      case "clear":
        return { type: "clear" };

      case "open": {
        if (!args[0]) {
          return {
            type: "error",
            message: "open: missing system name. Try: open second-brain",
          };
        }
        const slug = args[0].toLowerCase();
        if (!SYSTEM_SLUGS.includes(slug)) {
          return {
            type: "error",
            message: `open: system '${slug}' not found. Run 'projects' to list available systems.`,
          };
        }
        return { type: "view", view: "dashboard", payload: slug };
      }

      case "":
        return { type: "text", lines: [] };

      default:
        return {
          type: "error",
          message: `command not found: ${cmd}. Type 'help' for available commands.`,
        };
    }
  }, []);

  return { parse };
}
