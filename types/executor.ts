import type { Browser, Page } from "puppeteer";
import type { TaskType, WorkflowTask } from "./task";
import type { LogCollector } from "@/lib/log";

// types/executor.ts (notes-08).
// The execution environment is a JSON object keyed by node id holding
// per-node inputs/outputs, plus a shared Puppeteer `browser` that
// cannot live in JSON. `userId` is carried on the environment as a
// deviation from the tutorial shape: the Extract-data-with-AI executor
// needs it to look up (and decrypt) the user's credential.

export type PhaseEnvironment = {
  inputs: Record<string, string>;
  outputs: Record<string, string>;
};

export type Environment = {
  phases: Record<string, PhaseEnvironment>;
  browser?: Browser;
  page?: Page;
  log: LogCollector;
  userId: string;
};

export type ExecutionEnvironment<T extends WorkflowTask> = {
  getInput(name: string): string;
  setOutput(name: string, value: string): void;
  getBrowser(): Promise<Browser>;
  setBrowser(browser: Browser): void;
  getPage(): Promise<Page>;
  setPage(page: Page): void;
  log: LogCollector;
  /** The user running the workflow (needed e.g. for credential lookup). */
  userId: string;
  /** All phases' inputs/outputs keyed by node id (for webhook delivery). */
  phases: Record<string, PhaseEnvironment>;
};

export type ExecutorFunction<T extends WorkflowTask> = (
  environment: ExecutionEnvironment<T>
) => Promise<boolean>;

export type RegistryType = {
  [K in TaskType]: ExecutorFunction<WorkflowTask & { type: K }>;
};
