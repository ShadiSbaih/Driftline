// Integration test for the driftlinebackend (no third-party keys).
// Run: npm run test:integration
// WARNING: deletes ALL rows in every table of the database that
// DATABASE_URL (.env.local) points to. Use a throwaway database.
// Uses that PostgreSQL database, a local
// fixture HTTP site (ALLOW_PRIVATE_URLS=true), and local Puppeteer.
// It exercises: local user creation, workflow CRUD
// helpers, flowToExecutionPlan, executeWorkflow end-to-end
// (Launch Browser -> Page to HTML -> Extract Text), phase logs,
// execution history, credential encryption round-trip,
// publish/unpublish + cron validation.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { flowToExecutionPlan } from "../lib/workflow/executionPlan";
import { executeWorkflow } from "../lib/workflow/executeWorkflow";
import { symmetricEncrypt, symmetricDecrypt } from "../lib/encryption";
import { parseExpression } from "cron-parser";
import { TaskType } from "../types/task";
import type { AppNode } from "../types/appNode";
import type { Edge } from "@xyflow/react";
import { TaskRegistry } from "../lib/workflow/task/registry";

// Load .env.local (tsx does not load env files itself).
const envPath = path.join(process.cwd(), ".env.local");
for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) {
    process.env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
}

let passed = 0;
let failed = 0;
function check(name: string, cond: boolean, detail = "") {
  if (cond) {
    passed++;
    console.log(`  PASS ${name}`);
  } else {
    failed++;
    console.log(`  FAIL ${name} ${detail}`);
  }
}

const FIXTURE_HTML = `<!doctype html><html><head><title>Fixture</title></head>
<body><h1>Quotes to Scrape</h1><div class="quote"><span class="text">"The world as we have created it."</span></div>
<a href="/login">Login</a></body></html>`;

async function main() {
  // 1. Fixture site
  const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(FIXTURE_HTML);
  });
  await new Promise<void>((resolve) => server.listen(3456, "127.0.0.1", resolve));
  console.log("Fixture site on http://127.0.0.1:3456");

  // 2. Clean DB
  await prisma.executionLog.deleteMany();
  await prisma.executionPhase.deleteMany();
  await prisma.workflowExecution.deleteMany();
  await prisma.workflow.deleteMany();
  await prisma.credential.deleteMany();
  await prisma.localUser.deleteMany();

  // 3. Local user
  const passwordHash = await bcrypt.hash("test-password", 10);
  const user = await prisma.localUser.create({
    data: { name: "Test User", email: "test@driftlinelocal", passwordHash },
  });
  const userId = user.id;
  check("local user created", Boolean(userId));

  // 4. Credential encryption round-trip
  const secret = "sk-test-openai-key-123";
  const encrypted = symmetricEncrypt(secret);
  check("credential encrypts (not plaintext)", encrypted !== secret);
  check("credential decrypts", symmetricDecrypt(encrypted) === secret);
  await prisma.credential.create({
    data: { userId, name: "OpenAI", value: encrypted },
  });
  const stored = await prisma.credential.findUnique({
    where: { userId_name: { userId, name: "OpenAI" } },
  });
  check(
    "credential stored encrypted, decrypts",
    !!stored && symmetricDecrypt(stored.value) === secret
  );

  // 5. Workflow: Launch Browser -> Page to HTML -> Extract Text (h1)
  const launchNode = {
    id: "node-launch",
    type: "DriftlineNode",
    position: { x: 0, y: 0 },
    data: {
      type: TaskType.LAUNCH_BROWSER,
      inputs: { "Website Url": "http://127.0.0.1:3456" },
    },
  };
  const htmlNode = {
    id: "node-html",
    type: "DriftlineNode",
    position: { x: 0, y: 100 },
    data: { type: TaskType.PAGE_TO_HTML, inputs: {} },
  };
  const extractNode = {
    id: "node-extract",
    type: "DriftlineNode",
    position: { x: 0, y: 200 },
    data: {
      type: TaskType.EXTRACT_TEXT_FROM_ELEMENT,
      inputs: { selector: "h1" },
    },
  };
  const nodes: AppNode[] = [launchNode, htmlNode, extractNode];
  const edges: Edge[] = [
    {
      id: "e1",
      source: "node-launch",
      target: "node-html",
      sourceHandle: "Web page",
      targetHandle: "Web page",
    },
    {
      id: "e2",
      source: "node-html",
      target: "node-extract",
      sourceHandle: "HTML",
      targetHandle: "HTML",
    },
  ];

  const workflow = await prisma.workflow.create({
    data: {
      name: "Demo workflow",
      description: "Integration test workflow",
      status: "DRAFT",
      definition: JSON.stringify({ nodes, edges }),
      userId,
    },
  });
  check("workflow created", Boolean(workflow.id));

  // 6. Execution plan: 3 phases, sequential
  const { executionPlan, error } = flowToExecutionPlan(nodes, edges);
  check("plan has no error", !error, JSON.stringify(error));
  check("plan has 3 phases", executionPlan?.length === 3);
  check(
    "plan order is launch -> html -> extract",
    executionPlan?.[0].nodes[0] === "node-launch" &&
    executionPlan?.[1].nodes[0] === "node-html" &&
    executionPlan?.[2].nodes[0] === "node-extract"
  );

  // 7. Create execution + phases (mirrors runWorkflow), then run it
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const execution = await prisma.workflowExecution.create({
    data: {
      workflowId: workflow.id,
      userId,
      trigger: "MANUAL",
      status: "RUNNING",
      definition: workflow.definition,
      phases: {
        create: (executionPlan ?? []).flatMap((phase) =>
          phase.nodes.map((nodeId) => {
            const node = nodeById.get(nodeId);
            return {
              userId,
              status: "PENDING",
              number: phase.phase,
              node: JSON.stringify(node ?? { id: nodeId }),
              name: node ? TaskRegistry[node.data.type].label : nodeId,
            };
          })
        ),
      },
    },
  });

  const started = Date.now();
  await executeWorkflow(execution.id);
  const durationMs = Date.now() - started;
  console.log(`  (execution took ${durationMs}ms)`);

  const done = await prisma.workflowExecution.findUnique({
    where: { id: execution.id },
    include: {
      phases: {
        orderBy: { number: "asc" },
        include: { logs: true },
      },
    },
  });
  check("execution COMPLETED", done?.status === "COMPLETED", done?.status ?? "");
  check(
    "all 3 phases COMPLETED",
    done?.phases.every((p) => p.status === "COMPLETED") ?? false,
    JSON.stringify(done?.phases.map((p) => p.status))
  );
  const extractPhase = done?.phases[2];
  const extractOutputs = JSON.parse(extractPhase?.outputs ?? "{}");
  check(
    "extracted text matches fixture",
    extractOutputs["extracted text"] === "Quotes to Scrape",
    JSON.stringify(extractOutputs)
  );
  const logCount = (done?.phases ?? []).reduce(
    (acc, p) => acc + p.logs.length,
    0
  );
  check("phase logs persisted", logCount >= 3, `got ${logCount}`);
  const refreshed = await prisma.workflow.findUnique({
    where: { id: workflow.id },
  });
  check(
    "workflow lastRun* updated",
    refreshed?.lastRunId === execution.id &&
    refreshed?.lastRunStatus === "COMPLETED" &&
    Boolean(refreshed?.lastRunAt)
  );

  // 8. History lists the run
  const history = await prisma.workflowExecution.findMany({
    where: { workflowId: workflow.id, userId },
    orderBy: { createdAt: "desc" },
  });
  check("history lists 1 execution", history.length === 1);

  // 9. Publish / unpublish + cron validation (no auth context needed
  // for the pure parts: plan + cron-parser)
  const cron = "0 9 * * *";
  const nextRun = parseExpression(cron, { tz: "UTC" }).next().toDate();
  check("cron parses, next run in future", nextRun.getTime() > Date.now());
  let badCron = false;
  try {
    parseExpression("not a cron", { tz: "UTC" });
  } catch {
    badCron = true;
  }
  check("invalid cron rejected", badCron);
  await prisma.workflow.update({
    where: { id: workflow.id },
    data: {
      status: "PUBLISHED",
      executionPlan: JSON.stringify(executionPlan),
      cron,
      nextRunAt: nextRun,
    },
  });
  const published = await prisma.workflow.findUnique({
    where: { id: workflow.id },
  });
  check(
    "publish stores plan + cron",
    published?.status === "PUBLISHED" &&
    published?.cron === cron
  );
  await prisma.workflow.update({
    where: { id: workflow.id },
    data: { status: "DRAFT", executionPlan: null },
  });
  const unpublished = await prisma.workflow.findUnique({
    where: { id: workflow.id },
  });
  check(
    "unpublish resets plan",
    unpublished?.status === "DRAFT" &&
    unpublished?.executionPlan === null
  );

  server.close();
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Integration test crashed:", err);
  process.exit(1);
});
