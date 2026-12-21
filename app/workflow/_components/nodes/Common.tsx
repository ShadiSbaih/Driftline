import { TaskParamType } from "@/types/task";

export const colorForHandle: Record<TaskParamType, string> = {
  [TaskParamType.BROWSER_INSTANCE]: "!bg-sky-400",
  [TaskParamType.STRING]: "!bg-amber-400",
  [TaskParamType.SELECT]: "bg-rose-100",
  [TaskParamType.CREDENTIAL]: "!bg-violet-400",
};
