export type LogLevel = "info" | "error";

export type ExecutionLog = {
  id: string;
  // Stored as a plain String in the database ("info" | "error").
  logLevel: string;
  message: string;
  timestamp: Date;
  executionPhaseId: string;
};

export type ExecutionPhaseStatus =
  | "PENDING"
  | "RUNNING"
  | "COMPLETED"
  | "FAILED";

export type ExecutionPhase = {
  id: string;
  userId: string;
  status: string;
  number: number;
  node: string;
  name: string;
  startedAt: Date | null;
  completedAt: Date | null;
  inputs: string | null;
  outputs: string | null;
  workflowExecutionId: string;
  logs: ExecutionLog[];
};

export type WorkflowExecution = {
  id: string;
  workflowId: string;
  userId: string;
  trigger: string;
  status: string;
  definition: string | null;
  createdAt: Date;
  startedAt: Date | null;
  completedAt: Date | null;
  phases: ExecutionPhase[];
};
