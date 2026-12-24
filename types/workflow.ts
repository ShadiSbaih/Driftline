export enum WorkflowStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
}

export type WorkflowStatusType = `${WorkflowStatus}`;

export type Workflow = {
  id: string;
  name: string;
  description: string | null;
  userId: string;
  // Plain String column (values "DRAFT" | "PUBLISHED"), not a database
  // enum: see docs/decisions/ADR-006-neon-postgres.md. The
  // WorkflowStatus enum above is kept for comparisons in UI code.
  status: string;
  definition: string;
  executionPlan: string | null;
  cron: string | null;
  nextRunAt: Date | null;
  lastRunAt: Date | null;
  lastRunId: string | null;
  lastRunStatus: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type WorkflowExecutionPlanPhase = {
  phase: number;
  nodes: string[];
};

export type WorkflowExecutionPlan = WorkflowExecutionPlanPhase[];

export type FlowToExecutionPlanValidationError = {
  type: "NO_ENTRY_POINT" | "INVALID_INPUTS";
  invalidElements?: {
    nodeId: string;
    inputs: string[];
  }[];
};

export type AppNodeMissingInputs = {
  nodeId: string;
  inputs: string[];
};

export enum WorkflowExecutionStatus {
  RUNNING = "RUNNING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export enum ExecutionPhaseStatus {
  PENDING = "PENDING",
  RUNNING = "RUNNING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export enum WorkflowExecutionTrigger {
  MANUAL = "MANUAL",
  CRON = "CRON",
}
