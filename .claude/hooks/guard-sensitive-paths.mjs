import fs from "node:fs";
import path from "node:path";

// PreToolUse hook (Windows/macOS/Linux compatible via Node.js).
// Blocks reads/edits to .env / .env.local and edits to prisma/dev.db or
// existing migrations. Reads Claude Code hook payload JSON from stdin.

const BLOCK_ALL = [
  /^\.env$/,
  /^\.env\.local$/,
  /^\.env\.(development|staging|production)(\.local)?$/,
];

const BLOCK_WRITE = [
  /^prisma\/dev\.db$/,
  /^prisma\/migrations\/.+/,
];

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function normalizeRelPath(filePath) {
  if (!filePath) return "";
  const rel = path.relative(process.cwd(), path.resolve(filePath));
  return rel.replace(/\\/g, "/");
}

const raw = readStdin().trim();
if (!raw) process.exit(0);

let payload;
try {
  payload = JSON.parse(raw);
} catch {
  process.exit(0);
}

const toolName = String(payload.tool_name ?? "");
const target = payload.tool_input?.file_path ?? payload.tool_input?.path ?? "";
const rel = normalizeRelPath(target);
if (!rel || rel.startsWith("..")) process.exit(0);

const isWrite = toolName === "Edit" || toolName === "Write" || toolName === "MultiEdit";

if (rel !== ".env.example" && BLOCK_ALL.some((re) => re.test(rel))) {
  console.error(`BLOCKED by guard-sensitive-paths: '${rel}' is a protected secrets file. Use .env.example instead.`);
  process.exit(2);
}

if (isWrite && BLOCK_WRITE.some((re) => re.test(rel))) {
  console.error(`BLOCKED by guard-sensitive-paths: '${rel}' cannot be modified directly by an agent. Ask a human first.`);
  process.exit(2);
}

process.exit(0);
