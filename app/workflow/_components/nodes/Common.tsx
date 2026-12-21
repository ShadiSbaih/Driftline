import { TaskParamType } from "@/types/task";

export const colorForHandle: Record<TaskParamType, string> = {
  [TaskParamType.BROWSER_INSTANCE]: "!bg-sky-blue",
  [TaskParamType.STRING]: "!bg-honey",
  [TaskParamType.SELECT]: "!bg-coral-pink",
  [TaskParamType.CREDENTIAL]: "!bg-plum-violet",
};
