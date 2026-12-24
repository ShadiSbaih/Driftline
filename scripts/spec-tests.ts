// Runs the automatic tests of tests/tests-001.md, tests-003.md and tests-006.md,
// and three more: tests-002.md (T03) and tests-004.md (T04, T07).
// Run: npm run test:specs
// Safe by design: it never opens .env files and never connects to a
// database. Prisma is replaced by the in-memory store below, all keys are
// made up, and the only website is a local page on 127.0.0.1.
import http from "node:http";
import fs from "node:fs";
import type { AddressInfo } from "node:net";
import { setTestToken } from "./stubs/next-headers";

const env = process.env as Record<string, string | undefined>;
const TEST_KEY = "ab".repeat(32);
env.ENCRYPTION_KEY = TEST_KEY;
env.JWT_SECRET = "made-up-secret-for-spec-tests";
for (const name of [
  "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
  "ALLOW_PRIVATE_URLS",
  "BRIGHTDATA_WS_URL",
  "BRIGHTDATA_PROXY_SERVER",
  "AI_API_KEY",
  "OPENAI_API_KEY",
  "AI_BASE_URL",
]) {
  delete env[name];
}

// ---------- in-memory store ----------
type Row = Record<string, any>;
const db = {
  users: [] as Row[],
  credentials: [] as Row[],
  workflow: {} as Row,
  execution: {} as Row,
  phases: [] as Row[],
  runs: [] as Row[], // for the dashboard: { userId, status, createdAt, phases }
};
let nextId = 1;
const pick = (row: Row, select?: Row) =>
  select
    ? Object.fromEntries(Object.keys(select).map((key) => [key, row[key]]))
    : row;

const runsFor = ({ userId, createdAt }: Row) =>
  db.runs.filter(
    (run) =>
      run.userId === userId &&
      (!createdAt || (run.createdAt >= createdAt.gte && run.createdAt <= createdAt.lte))
  );

(globalThis as any).prisma = {
  localUser: {
    findUnique: async ({ where }: any) =>
      db.users.find((u) => u.email === where.email) ?? null,
    create: async ({ data }: any) => {
      const row = { id: `user-${nextId++}`, ...data };
      db.users.push(row);
      return row;
    },
  },
  credential: {
    create: async ({ data, select }: any) => {
      const row = { id: `cred-${nextId++}`, createdAt: new Date(), ...data };
      db.credentials.push(row);
      return pick(row, select);
    },
    findMany: async ({ where, select }: any) =>
      db.credentials
        .filter((c) => c.userId === where.userId)
        .map((c) => pick(c, select)),
    delete: async ({ where }: any) => {
      const { userId, name } = where.userId_name;
      const index = db.credentials.findIndex(
        (c) => c.userId === userId && c.name === name
      );
      if (index === -1) throw new Error("Record to delete does not exist.");
      return db.credentials.splice(index, 1)[0];
    },
  },
  workflowExecution: {
    findUnique: async () => ({
      ...db.execution,
      workflow: db.workflow,
      phases: db.phases,
    }),
    update: async ({ data }: any) => Object.assign(db.execution, data),
    findMany: async ({ where, select }: any) => runsFor(where).map((run) => pick(run, select)),
    count: async ({ where }: any) => runsFor(where).length,
    aggregate: async ({ where }: any) => {
      const times = runsFor(where).map((run) => run.createdAt.getTime());
      return { _min: { createdAt: times.length ? new Date(Math.min(...times)) : null } };
    },
  },
  workflow: {
    findUnique: async ({ select }: any) => pick(db.workflow, select),
    update: async ({ data }: any) => Object.assign(db.workflow, data),
  },
  executionPhase: {
    count: async ({ where }: any) =>
      runsFor(where.execution).reduce((total, run) => total + run.phases, 0),
    updateMany: async ({ data }: any) =>
      db.phases.forEach((phase) => Object.assign(phase, data)),
    update: async ({ where, data }: any) => {
      const { logs, ...rest } = data;
      const phase = db.phases.find((p) => p.id === where.id)!;
      Object.assign(phase, rest);
      if (logs) phase.logs = logs.createMany.data;
    },
  },
};

// ---------- small test runner ----------
let failed = 0;
let skipped = 0;
let passed = 0;
async function test(id: string, ac: string, run: () => Promise<[boolean, string]>) {
  let ok = false;
  let actual = "";
  try {
    [ok, actual] = await run();
  } catch (error) {
    actual = `crashed: ${error instanceof Error ? error.message : error}`;
  }
  ok ? passed++ : failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${id}  ${ac.padEnd(4)}  ${actual}`);
}
async function errorOf(run: () => Promise<unknown> | unknown): Promise<string> {
  try {
    await run();
    return "no error";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}
const post = (body: unknown) =>
  new Request("http://localhost/api", {
    method: "POST",
    body: JSON.stringify(body),
  });

async function spec001() {
  console.log("\nSpec 001: sign-in and credentials");
  const register = (await import("../app/api/auth/register/route")).POST;
  const login = (await import("../app/api/auth/login/route")).POST;
  const { createCredential } = await import("../actions/credentials/createCredential");
  const { getCredentials } = await import("../actions/credentials/getCredentials");
  const { deleteCredential } = await import("../actions/credentials/deleteCredential");
  const { signLocalToken } = await import("../lib/auth");
  const { symmetricDecrypt } = await import("../lib/encryption");

  const nadia = { name: "Nadia Test", email: "nadia@example.test", password: "secret-6" };
  const signInAs = (userId: string) => setTestToken(signLocalToken(userId));

  await test("001/T01", "AC1", async () => {
    const res = await register(post(nadia));
    const cookie = res.headers.get("set-cookie") ?? "";
    const hash = db.users[0]?.passwordHash ?? "";
    const ok =
      res.status === 200 &&
      hash.startsWith("$2") &&
      !hash.includes(nadia.password) &&
      /driftlinetoken=/.test(cookie) &&
      /HttpOnly/i.test(cookie) &&
      /SameSite=lax/i.test(cookie) &&
      /Max-Age=2592000/.test(cookie);
    return [ok, `${res.status}, bcrypt hash saved, cookie HttpOnly + SameSite=lax + 30 days`];
  });
  await test("001/T02", "AC5", async () => {
    const res = await register(post(nadia));
    const { error } = await res.json();
    return [
      res.status === 400 &&
        error === "An account with this email already exists" &&
        db.users.length === 1,
      `${res.status} "${error}", accounts: ${db.users.length}`,
    ];
  });
  await test("001/T03", "AC7", async () => {
    const wrong = await login(post({ email: nadia.email, password: "wrong" }));
    const unknown = await login(post({ email: "nobody@example.test", password: "wrong" }));
    const a = (await wrong.json()).error;
    const b = (await unknown.json()).error;
    return [
      wrong.status === 401 && unknown.status === 401 && a === b && a === "Invalid email or password",
      `${wrong.status} and ${unknown.status}, both "${a}"`,
    ];
  });

  signInAs("owner-a");
  await test("001/T04", "AC2", async () => {
    const plain = "made-up-key-123";
    await createCredential({ name: "OpenAI", value: plain });
    const saved = db.credentials[0].value as string;
    return [
      !saved.includes(plain) && symmetricDecrypt(saved) === plain,
      "saved text differs from the secret and decrypts back to it",
    ];
  });
  await test("001/T05", "AC3", async () => {
    const created = await createCredential({ name: "Second", value: "another-made-up-key" });
    const list = await getCredentials();
    const keys = [created, ...list].map((c) => Object.keys(c).sort().join(","));
    return [
      list.length === 2 && keys.every((k) => k === "createdAt,id,name"),
      `create and list return only: ${Array.from(new Set(keys)).join(" | ")}`,
    ];
  });
  await test("001/T06", "AC4", async () => {
    const before = db.credentials.length;
    const results: string[] = [];
    for (const key of [undefined, "abc123", "z".repeat(64)]) {
      if (key === undefined) delete env.ENCRYPTION_KEY;
      else env.ENCRYPTION_KEY = key;
      results.push(await errorOf(() => createCredential({ name: "X", value: "y" })));
    }
    env.ENCRYPTION_KEY = TEST_KEY;
    const ok =
      results[0].startsWith("ENCRYPTION_KEY is not set") &&
      results.slice(1).every((r) => r === "ENCRYPTION_KEY must be 32 bytes (64 hex characters)") &&
      db.credentials.length === before;
    return [ok, "missing, short and non-hex key: clear error each time, nothing saved"];
  });
  await test("001/T07", "AC6", async () => {
    const before = db.credentials.length;
    const inputs = [
      { name: "", value: "x" },
      { name: "n".repeat(31), value: "x" },
      { name: "ok", value: "" },
      { name: "ok", value: "v".repeat(501) },
    ];
    const results = await Promise.all(inputs.map((i) => errorOf(() => createCredential(i))));
    return [
      results.every((r) => r === "Invalid form data") && db.credentials.length === before,
      `4 bad inputs, all "${Array.from(new Set(results)).join(" | ")}", nothing saved`,
    ];
  });
  await test("001/T08", "AC2", async () => {
    const strange = "مفتاح سري 🔑 '; DROP TABLE \"Credential\"; --";
    await createCredential({ name: "عربي 🔑", value: strange });
    const saved = db.credentials[db.credentials.length - 1].value;
    return [symmetricDecrypt(saved) === strange, "Arabic, emoji and SQL text come back unchanged"];
  });
  await test("001/T09", "AC6", async () => {
    const before = db.users.length;
    const bodies = [
      { ...nadia, email: "not-an-email" },
      { ...nadia, email: "short@example.test", password: "12345" },
      { ...nadia, email: "empty@example.test", name: "" },
    ];
    const statuses: string[] = [];
    for (const body of bodies) {
      const res = await register(post(body));
      statuses.push(`${res.status} "${(await res.json()).error}"`);
    }
    return [
      statuses.every((s) => s === '400 "Invalid form data"') && db.users.length === before,
      `3 bad sign-ups, all ${Array.from(new Set(statuses)).join(" | ")}`,
    ];
  });
  await test("001/T10", "AC8", async () => {
    signInAs("owner-b");
    const list = await getCredentials();
    const error = await errorOf(() => deleteCredential("OpenAI"));
    const stillThere = db.credentials.some((c) => c.userId === "owner-a" && c.name === "OpenAI");
    return [
      list.length === 0 && error !== "no error" && stillThere,
      "user B sees 0 credentials and cannot delete user A's credential",
    ];
  });
  await test("001/T11", "AC9", async () => {
    setTestToken(undefined);
    const none = await errorOf(() => getCredentials());
    setTestToken("fake.token.value");
    const fake = await errorOf(() => getCredentials());
    return [none === "Unauthenticated" && fake === "Unauthenticated", `no cookie: "${none}", fake cookie: "${fake}"`];
  });
  await test("001/T12", "AC1", async () => {
    const old = env.NODE_ENV;
    env.NODE_ENV = "production";
    const res = await login(post({ email: nadia.email, password: nadia.password }));
    env.NODE_ENV = old;
    return [res.status === 200 && /Secure/i.test(res.headers.get("set-cookie") ?? ""), `${res.status}, cookie is Secure in production`];
  });
}

function findChrome(): string | undefined {
  return [
    env.PUPPETEER_EXECUTABLE_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((p) => p && fs.existsSync(p));
}

function loadWorkflow(url: string, selector: string) {
  const node = (id: string, type: string, inputs: Row) => ({
    id,
    type: "DriftlineNode",
    position: { x: 0, y: 0 },
    data: { type, inputs },
  });
  const nodes = [
    node("n1", "LAUNCH_BROWSER", { "Website Url": url }),
    node("n2", "PAGE_TO_HTML", {}),
    node("n3", "EXTRACT_TEXT_FROM_ELEMENT", { selector }),
    node("n4", "EXTRACT_TEXT_FROM_ELEMENT", { selector: "h1" }),
  ];
  const edge = (source: string, target: string, handle: string) => ({
    id: `${source}-${target}`, source, target, sourceHandle: handle, targetHandle: handle,
  });
  const edges = [edge("n1", "n2", "Web page"), edge("n2", "n3", "HTML"), edge("n2", "n4", "HTML")];
  db.workflow = { id: "w1", definition: "{}" };
  db.execution = { id: "run-1", workflowId: "w1", userId: "owner-a", definition: JSON.stringify({ nodes, edges }) };
  db.phases = nodes.map((n, i) => ({ id: `p${i + 1}`, number: i + 1, node: JSON.stringify(n), name: n.id, userId: "owner-a", logs: [] }));
}

async function spec003() {
  console.log("\nSpec 003: execution engine and URL guard");
  // Puppeteer reads this variable when it is first imported.
  const chrome = findChrome();
  if (chrome) env.PUPPETEER_EXECUTABLE_PATH = chrome;
  const { assertPublicUrl } = await import("../lib/workflow/urlGuard");
  const { executeWorkflow } = await import("../lib/workflow/executeWorkflow");
  const { ExecutorRegistry } = await import("../lib/workflow/executor/registry");
  const { createLogCollector } = await import("../lib/log");
  // require (not import) gives the same puppeteer object the engine uses.
  const { default: puppeteer } = require("puppeteer") as typeof import("puppeteer");

  const guard = (id: string, ac: string, urls: string[], blocked: boolean) =>
    test(id, ac, async () => {
      const wrong: string[] = [];
      for (const url of urls) {
        const error = await errorOf(() => assertPublicUrl(url));
        if ((error !== "no error") !== blocked) wrong.push(url);
      }
      const word = blocked ? "blocked" : "allowed";
      return [
        wrong.length === 0,
        wrong.length ? `NOT ${word}: ${wrong.join(" , ")}` : `all ${urls.length} addresses ${word}`,
      ];
    });

  await guard("003/T03", "AC2", ["http://localhost/", "http://127.0.0.1/", "http://10.0.0.1/", "http://172.16.0.1/", "http://192.168.1.1/", "http://169.254.169.254/latest/meta-data/"], true);
  await guard("003/T04", "AC2", ["http://[::1]/", "http://[fe80::1]/", "http://[::ffff:127.0.0.1]/", "http://[::ffff:a9fe:a9fe]/", "http://0.0.0.0/", "http://2130706433/"], true);
  await guard("003/T10", "AC2", ["http://[fd00::1]/", "http://[fc00::1]/", "http://[::]/"], true);
  await guard("003/T12", "AC2", ["http://[::127.0.0.1]/", "http://[::a9fe:a9fe]/", "http://[fe90::1]/", "http://[64:ff9b::7f00:1]/", "http://100.64.0.1/", "http://[fec0::1]/", "http://[2002:7f00:1::]/"], true);
  await guard("003/T05", "AC7", ["", "not a url", "file:///etc/passwd", "javascript:alert(1)", "ftp://example.test/"], true);
  await guard("003/T06", "AC2", ["http://93.184.216.34/", "https://[2606:4700:4700::1111]/", "http://[64:ff9b::5db8:d822]/", "http://100.63.255.255/", "http://100.128.0.1/"], false);

  await test("003/T07", "AC6", async () => {
    let calls = 0;
    const realFetch = globalThis.fetch;
    globalThis.fetch = (async () => { calls++; return new Response("ok"); }) as typeof fetch;
    const log = createLogCollector();
    const ok = await (ExecutorRegistry.DELIVER_VIA_WEBHOOK as any)({
      getInput: (name: string) => (name === "Target URL" ? "http://169.254.169.254/" : ""),
      log,
      phases: {},
    });
    globalThis.fetch = realFetch;
    const message = log.getAll()[0]?.message;
    return [ok === false && calls === 0 && /^Private URL blocked/.test(message ?? ""), `phase failed, 0 requests sent, log: "${message}"`];
  });

  if (!chrome) {
    skipped += 5;
    console.log("SKIP  003/T01 T02 T08 T09, 004/T07  no Chrome or Chromium on this computer");
    return;
  }
  const server = http.createServer((_req, res) => {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end("<h1>Quotes to Scrape</h1>");
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
  const browsers: { connected: boolean }[] = [];
  const allClosed = () => browsers.every((browser) => !browser.connected);
  const realLaunch = puppeteer.launch.bind(puppeteer);
  puppeteer.launch = async (options) => {
    const browser = await realLaunch(options);
    browsers.push(browser);
    return browser;
  };
  env.ALLOW_PRIVATE_URLS = "true";

  await test("003/T01", "AC1", async () => {
    loadWorkflow(url, "h1");
    await executeWorkflow("run-1");
    const text = JSON.parse(db.phases[2].outputs ?? "{}")["extracted text"];
    const logs = db.phases.reduce((n, p) => n + p.logs.length, 0);
    return [
      db.execution.status === "COMPLETED" && db.phases.every((p) => p.status === "COMPLETED") && text === "Quotes to Scrape" && logs >= 3,
      `${db.execution.status}, text "${text}", ${logs} logs` + (db.phases[0].status === "FAILED" ? `, ${db.phases[0].logs[0]?.message}` : ""),
    ];
  });
  await test("003/T02", "AC3", async () => [browsers.length === 1 && allClosed(), `browsers opened: ${browsers.length}, still open: ${browsers.filter((b) => b.connected).length}`]);
  await test("003/T08", "AC5", async () => {
    loadWorkflow(url, "#does-not-exist");
    await executeWorkflow("run-1");
    const statuses = db.phases.map((p) => p.status).join(", ");
    const log = db.phases[2].logs[0]?.message;
    return [
      statuses === "COMPLETED, COMPLETED, FAILED, PENDING" && db.execution.status === "FAILED" && browsers.length === 2 && allClosed() && log === "Element not found",
      `phases: ${statuses}; run ${db.execution.status}; log "${log}"; browser closed`,
    ];
  });
  await test("003/T09", "AC4", async () => {
    loadWorkflow(url, "h1");
    const run = executeWorkflow("run-1");
    await new Promise((done) => setTimeout(done, 50));
    db.workflow.lastRunId = "run-2";
    db.workflow.lastRunStatus = "RUNNING";
    await run;
    return [
      db.execution.status === "COMPLETED" && db.workflow.lastRunStatus === "RUNNING",
      `run-1 ${db.execution.status}; workflow still shows run-2 as ${db.workflow.lastRunStatus}`,
    ];
  });
  await test("004/T07", "AC2", async () => {
    const { flowToExecutionPlan } = await import("../lib/workflow/executionPlan");
    loadWorkflow(url, "h1");
    const { nodes, edges } = JSON.parse(db.execution.definition);
    nodes[2].data = { type: "EXTRACT_DATA_WITH_AI", inputs: { Prompt: "Find the login fields" } };
    edges[1].targetHandle = "Content";
    const flow = { nodes: nodes.slice(0, 3), edges: edges.slice(0, 2) };
    const { error } = flowToExecutionPlan(flow.nodes, flow.edges);
    if (error) return [false, `the plan refused to start: ${JSON.stringify(error)}`];
    db.execution.definition = JSON.stringify(flow);
    db.phases = db.phases.slice(0, 3);
    db.phases[2].node = JSON.stringify(flow.nodes[2]);
    await executeWorkflow("run-1");
    const answer = JSON.parse(db.phases[2].outputs ?? "{}").extractedData ?? "";
    return [
      db.execution.status === "COMPLETED" && answer.includes('"usernameSelector":"#username"'),
      `plan accepted, run ${db.execution.status}, answer: ${answer}`,
    ];
  });
  delete env.ALLOW_PRIVATE_URLS;
  server.close();
}

async function specs002And004() {
  console.log("\nSpecs 002 and 004: plan order, and the AI step with no key");
  const { flowToExecutionPlan } = await import("../lib/workflow/executionPlan");
  const { ExtractDataWithAiExecutor } = await import("../lib/workflow/executor/extractDataWithAiExecutor");
  const { createLogCollector } = await import("../lib/log");

  await test("002/T03", "AC3", async () => {
    loadWorkflow("https://example.test", "h1");
    const { nodes, edges } = JSON.parse(db.execution.definition);
    const reversed = nodes.slice(0, 3).reverse();
    const used = edges.filter((e: Row) => e.target !== "n4");
    const { executionPlan } = flowToExecutionPlan(reversed, used);
    const order = (executionPlan ?? []).map((p: Row) => `${p.phase}:${p.nodes.map((n: any) => n.id ?? n)}`).join(" ");
    return [order === "1:n1 2:n2 3:n3", `phases: ${order}`];
  });
  await test("004/T04", "AC2", async () => {
    const outputs: Row = {};
    const ok = await (ExtractDataWithAiExecutor as any)({
      getInput: (name: string) => ({ Content: "<h1>Login</h1>", Prompt: "Find the login fields" } as Row)[name],
      setOutput: (name: string, value: string) => { outputs[name] = value; },
      log: createLogCollector(),
      userId: "owner-a",
    });
    const expected = JSON.stringify({ usernameSelector: "#username", passwordSelector: "#password", loginSelector: "input[type='submit']" });
    return [ok === true && outputs.extractedData === expected, `real AI step returned: ${outputs.extractedData}`];
  });
}

async function spec006() {
  console.log("\nSpec 006: dashboard");
  const { getPeriods } = await import("../actions/analytics/getPeriods");
  const { getStatsCardValues } = await import("../actions/analytics/getStatsCardValues");
  const { getWorkflowExecutionStats } = await import("../actions/analytics/getWorkflowExecutionStats");
  const { signLocalToken } = await import("../lib/auth");
  setTestToken(signLocalToken("owner-a"));
  const december = { year: 2026, month: 11 };
  const run = (createdAt: string, status = "COMPLETED", userId = "owner-a") => ({ userId, status, createdAt: new Date(createdAt), phases: 3 });
  const dayOf = async (date: string) => (await getWorkflowExecutionStats(december)).find((d) => d.date === date);

  await test("006/T01", "AC1", async () => {
    db.runs = [];
    const now = new Date();
    const periods = await getPeriods();
    return [
      periods.length === 1 && periods[0].year === now.getUTCFullYear() && periods[0].month === now.getUTCMonth(),
      `periods offered: ${JSON.stringify(periods)}`,
    ];
  });
  db.runs = [
    run("2026-12-21T08:00:00Z"),
    run("2026-12-21T09:00:00Z"),
    run("2026-12-21T10:00:00Z", "FAILED"),
    run("2026-12-20T10:00:00Z", "RUNNING"),
    run("2026-12-21T11:00:00Z", "COMPLETED", "owner-b"),
  ];
  await test("006/T02", "AC2", async () => {
    const day = await dayOf("2026-12-21");
    return [day?.success === 2 && day.failed === 1, JSON.stringify(day)];
  });
  await test("006/T03", "AC3", async () => {
    const cards = await getStatsCardValues(december);
    const success = (await getWorkflowExecutionStats(december)).reduce((n, d) => n + d.success, 0);
    return [
      cards.workflowExecutions === 4 && cards.phaseExecutions === 12 && success === 2,
      `user A sees ${cards.workflowExecutions} runs and ${cards.phaseExecutions} phases, none of user B`,
    ];
  });
  await test("006/T04", "AC2", async () => {
    const day = await dayOf("2026-12-20");
    return [day?.success === 0 && day.failed === 0, JSON.stringify(day)];
  });
  await test("006/T05", "AC4", async () => {
    // First and last minutes of December in UTC, then one run in November and one in January.
    db.runs = ["2026-12-01T00:30:00Z", "2026-12-31T12:00:00Z", "2026-12-31T23:59:59Z", "2026-11-30T23:59:59Z", "2027-01-01T00:00:00Z"].map((t) => run(t));
    const old = env.TZ;
    const wrong: string[] = [];
    const zones = ["UTC", "Asia/Hebron", "America/Los_Angeles", "Pacific/Kiritimati"];
    for (const zone of zones) {
      env.TZ = zone;
      if (zone !== "UTC" && new Date().getTimezoneOffset() === 0) wrong.push(`${zone}: clock did not change`);
      const days = await getWorkflowExecutionStats(december);
      const cards = await getStatsCardValues(december);
      const last = days[days.length - 1];
      const ok =
        days.length === 31 && days[0].date === "2026-12-01" && days[0].success === 1 &&
        last.date === "2026-12-31" && last.success === 2 && cards.workflowExecutions === 3;
      if (!ok) wrong.push(`${zone}: ${days[0].date} to ${last.date}, chart ${days.reduce((n, d) => n + d.success, 0)}, card ${cards.workflowExecutions}`);
    }
    if (old === undefined) delete env.TZ;
    else env.TZ = old;
    return [wrong.length === 0, wrong.length ? wrong.join(" | ") : `same 31 days and 3 runs in ${zones.length} time zones`];
  });
}

async function main() {
  await spec001();
  await spec003();
  await specs002And004();
  await spec006();
  console.log(`\n${passed} passed, ${failed} failed, ${skipped} skipped`);
  process.exit(failed ? 1 : 0);
}

main();
