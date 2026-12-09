export type Period = {
  year: number;
  month: number;
};

export type StatsCardValues = {
  workflowExecutions: number;
  phaseExecutions: number;
};

export type ExecutionStats = {
  date: string;
  success: number;
  failed: number;
};
