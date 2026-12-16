import "server-only";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createLogCollector, type LogCollector } from "@/lib/log";
import { TaskRegistry } from "./task/registry";
import { ExecutorRegistry } from "./executor/registry";
import type { AppNode } from "@/types/appNode";
import type { Edge } from "@xyflow/react";
import {
  ExecutionPhaseStatus,
  WorkflowExecutionStatus,
} from "@/types/workflow";
import type {
  Environment,
  ExecutionEnvironment,
  PhaseEnvironment,
} from "@/types/executor";
import type { WorkflowTask } from "@/types/task";

// lib/workflow/executeWorkflow.ts — the execution engine.
// Plan → run → execute → executors → logs.
// Deliberate sequential execution despite parallel-compatible phases.

export async function executeWorkflow(
  executionId: string,
  nextRunAt?: Date
): Promise<void> {
  const execution = await prisma.workflowExecution.findUnique({
    where: { id: executionId },
    include: { workflow: true, phases: true },
  });
  if (!execution) throw new Error("execution not found");

  const environment = createExecutionEnvironment(execution.userId);

  await initializeWorkflowExecution(executionId, execution.workflowId, nextRunAt);
  await initializePhaseStatuses(execution);

  // The flow definition (nodes + edges) is stored on the execution
  // (WorkflowExecution.definition migration, notes-09); fall back to
  // the workflow's saved definition.
  let nodes: AppNode[] = [];
  let edges: Edge[] = [];
  try {
    const flow = JSON.parse(
      execution.definition ?? execution.workflow.definition ?? "{}"
    );
    nodes = flow.nodes ?? [];
    edges = flow.edges ?? [];
  } catch {
    // Malformed definition — phases will fail on their own lookups.
  }
  const nodeById = new Map(nodes.map((n) => [n.id, n]));

  let executionFailed = false;

  const phases = [...execution.phases].sort((a, b) => a.number - b.number);
  for (const phase of phases) {
    const node = nodeById.get(JSON.parse(phase.node).id as string);
    const phaseExecution = await executeWorkflowPhase(
      phase,
      environment,
      edges,
      node
    );
    if (!phaseExecution.success) {
      executionFailed = true;
      break;
    }
  }

  await finalizeWorkflowExecution(
    executionId,
    execution.workflowId,
    executionFailed
  );

  // The shared browser cannot live in JSON — close it here.
  if (environment.browser) {
    try {
      await environment.browser.close();
    } catch (error) {
      console.error("Cannot close browser", error);
    }
  }

  try {
    revalidatePath("/workflows/runs");
  } catch {
    // revalidatePath throws outside a request context (e.g. when the
    // engine is driven from a script/test); the execution itself is done.
  }
}

function createExecutionEnvironment(userId: string): Environment {
  return { phases: {}, log: createLogCollector(), userId };
}

async function initializeWorkflowExecution(
  executionId: string,
  workflowId: string,
  nextRunAt?: Date
) {
  await prisma.workflowExecution.update({
    where: { id: executionId },
    data: {
      startedAt: new Date(),
      status: WorkflowExecutionStatus.RUNNING,
    },
  });
  // lastRun* fields are intentionally redundant (notes-08 §1.6.5): the
  // workflow card reads them instead of querying the executions table.
  await prisma.workflow.update({
    where: { id: workflowId },
    data: {
      lastRunAt: new Date(),
      lastRunStatus: WorkflowExecutionStatus.RUNNING,
      lastRunId: executionId,
      ...(nextRunAt ? { nextRunAt } : {}),
    },
  });
}

async function initializePhaseStatuses(execution: any) {
  await prisma.executionPhase.updateMany({
    where: {
      id: { in: execution.phases.map((phase: any) => phase.id) },
    },
    data: { status: ExecutionPhaseStatus.PENDING },
  });
}

async function finalizeWorkflowExecution(
  executionId: string,
  workflowId: string,
  executionFailed: boolean
) {
  const status = executionFailed
    ? WorkflowExecutionStatus.FAILED
    : WorkflowExecutionStatus.COMPLETED;
  await prisma.workflowExecution.update({
    where: { id: executionId },
    data: {
      status,
      completedAt: new Date(),
    },
  });
  // Race-condition guard: only update the workflow's last-run status
  // if this execution is still the latest run.
  try {
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId },
      select: { lastRunId: true },
    });
    if (workflow?.lastRunId === executionId) {
      await prisma.workflow.update({
        where: { id: workflowId },
        data: { lastRunStatus: status },
      });
    }
  } catch {
    // Intentionally empty (as on camera).
  }
}

async function executeWorkflowPhase(
  phase: {
    id: string;
    node: string;
    name: string;
    userId: string;
  },
  environment: Environment,
  edges: Edge[],
  node?: AppNode
): Promise<{ success: boolean }> {
  const startedAt = new Date();
  const parsedNode = (node ?? JSON.parse(phase.node)) as AppNode;

  await prisma.executionPhase.update({
    where: { id: phase.id },
    data: { status: ExecutionPhaseStatus.RUNNING, startedAt },
  });

  const logCollector = createLogCollector();
  environment.log = logCollector;

  const execEnv = setupEnvironmentForPhase(
    environment,
    parsedNode,
    edges
  );
  const phaseSuccess = await executePhase(parsedNode, execEnv);

  await finalizePhase(
    phase.id,
    phaseSuccess,
    logCollector,
    environment.phases[parsedNode.id]
  );
  return { success: phaseSuccess };
}

async function executePhase(
  node: AppNode,
  environment: ExecutionEnvironment<WorkflowTask>
): Promise<boolean> {
  const executor = ExecutorRegistry[node.data.type];
  if (!executor) {
    environment.log.error(`Not found executor for ${node.data.type}`);
    return false;
  }
  return executor(environment);
}

async function finalizePhase(
  phaseId: string,
  success: boolean,
  logCollector: LogCollector,
  phaseEnvironment?: PhaseEnvironment
) {
  await prisma.executionPhase.update({
    where: { id: phaseId },
    data: {
      status: success
        ? ExecutionPhaseStatus.COMPLETED
        : ExecutionPhaseStatus.FAILED,
      completedAt: new Date(),
      inputs: phaseEnvironment
        ? JSON.stringify(phaseEnvironment.inputs)
        : undefined,
      outputs: phaseEnvironment
        ? JSON.stringify(phaseEnvironment.outputs)
        : undefined,
      logs: {
        createMany: {
          data: logCollector.getAll().map((log) => ({
            message: log.message,
            timestamp: log.timestamp,
            logLevel: log.level,
          })),
        },
      },
    },
  });
}

// setupEnvironmentForPhase — resolves a phase's inputs: user-provided
// values from the node, otherwise the connected output of an upstream
// node (via edges). Browser-instance inputs are skipped: a browser
// can't live in JSON, it lives in the runtime environment.
function setupEnvironmentForPhase(
  environment: Environment,
  node: AppNode,
  edges: Edge[]
): ExecutionEnvironment<WorkflowTask> {
  const phaseEnv: PhaseEnvironment = { inputs: {}, outputs: {} };
  const task = TaskRegistry[node.data.type];

  for (const input of task.inputs) {
    if (input.type === "BROWSER_INSTANCE") continue;
    const userValue = node.data.inputs[input.name];
    if (userValue) {
      phaseEnv.inputs[input.name] = userValue;
      continue;
    }
    const edge = edges.find(
      (e) => e.target === node.id && e.targetHandle === input.name
    );
    if (edge) {
      const sourceOutput =
        environment.phases[edge.source]?.outputs[edge.sourceHandle ?? ""];
      if (sourceOutput !== undefined) {
        phaseEnv.inputs[input.name] = sourceOutput;
        continue;
      }
      console.error("Missing edge for input", input.name);
    }
  }

  environment.phases[node.id] = phaseEnv;

  return {
    getInput: (name: string) => phaseEnv.inputs[name] ?? "",
    setOutput: (name: string, value: string) => {
      phaseEnv.outputs[name] = value;
    },
    getBrowser: async () => {
      if (!environment.browser) throw new Error("Browser not found");
      return environment.browser;
    },
    setBrowser: (browser) => {
      environment.browser = browser;
    },
    getPage: async () => {
      if (environment.page) return environment.page;
      if (!environment.browser) throw new Error("Browser not found");
      const pages = await environment.browser.pages();
      const page = pages[pages.length - 1];
      if (!page) throw new Error("No page found in browser");
      environment.page = page;
      return page;
    },
    setPage: (page) => {
      environment.page = page;
    },
    log: environment.log,
    userId: environment.userId,
    phases: environment.phases,
  };
}
