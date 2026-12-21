import fs from "node:fs";
import path from "node:path";

// PostToolUse hook (Windows/macOS/Linux compatible via Node.js).
// Reminds the agent to update docs/STATUS.md when specs, schema, or
// core workflow engine files change. Never blocks — exit 0 always.

const WATCH_PATTERNS = [
  /^specs\/.+\.md$/,
  /^docs\/DESIGN\.md$/,
  /^app\/globals\.css$/,
  /^tailwind\.config\.ts$/,
  /^prisma\/schema\.prisma$/,
  /^lib\/workflow\/executeWorkflow\.ts$/,
  /^lib\/workflow\/executionPlan\.ts$/,
  /^lib\/workflow\/executor\/.+\.ts$/,
  /^app\/api\/workflows\/.+\.ts$/,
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

const target = payload.tool_input?.file_path ?? payload.tool_input?.path ?? "";
const rel = normalizeRelPath(target);
if (!rel || rel.startsWith("..")) process.exit(0);

if (WATCH_PATTERNS.some((re) => re.test(rel))) {
  console.log(
    `[status-reminder] You modified '${rel}'. Check whether docs/STATUS.md (or @status-keeper) and matching specs/tests-*.md need updating.`
  );
}

process.exit(0);
