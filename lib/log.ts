// Log collector — lib/log.ts (notes-09 §4.5).
// Per-phase collector; logs are persisted to ExecutionLog rows with
// createMany when the phase finalizes, and the viewer orders them by
// timestamp ascending. Levels are only "info" and "error" in the final
// tutorial code ("warning" was added temporarily, then removed).

export const logLevels = ["info", "error"] as const;
export type LogLevel = (typeof logLevels)[number];
export type Log = { message: string; level: LogLevel; timestamp: Date };
export type LogFunction = (message: string) => void;
export type LogCollector = {
  getAll: () => Log[];
} & { [K in LogLevel]: LogFunction };

export function createLogCollector(): LogCollector {
  const logs: Log[] = [];
  const getAll = () => logs;
  const logFunctions = {} as Record<LogLevel, LogFunction>;
  logLevels.forEach((level) => {
    logFunctions[level] = (message: string) => {
      logs.push({ message, level, timestamp: new Date() });
    };
  });
  return { getAll, ...logFunctions };
}
