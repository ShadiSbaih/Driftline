import type { TaskParam } from "@/types/task";

export type ParamProps = {
  param: TaskParam;
  value: string;
  updateValue: (newValue: string) => void;
  disabled?: boolean;
  // Set by NodeInput when this input failed execution-plan validation.
  isInvalid?: boolean;
};
