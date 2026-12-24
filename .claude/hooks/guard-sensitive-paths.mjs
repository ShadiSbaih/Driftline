import fs from "node:fs";
import path from "node:path";

// PreToolUse hook (Windows/macOS/Linux compatible via Node.js).
// Blocks reads/edits to .env / .env.local and edits to prisma/dev.db or
// existing migrations. Asks a person before a feature spec changes. Reads Claude Code hook payload JSON from stdin.

const BLOCK_ALL = [
  /^\.env$/,
  /^\.env\.local$/,
  /^\.env\.(development|staging|production)(\.local)?$/,
];

const BLOCK_WRITE = [
  /^prisma\/dev\.db$/,
  /^prisma\/migrations\/.+/,
];

// Specs are the agreement with the owner: a person must say yes first.
const ASK_WRITE = [/^specs\/\d{3}-.+\.md$/];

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

if (isWrite && ASK_WRITE.some((re) => re.test(rel))) {
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "ask",
        permissionDecisionReason: `'${rel}' is a feature spec. Its rules belong to the project owner. Allow this change?`,
      },
    })
  );
}

process.exit(0);
