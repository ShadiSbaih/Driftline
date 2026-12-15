import { Brain, type LucideProps } from "lucide-react";
import { TaskParamType, TaskType, type WorkflowTask } from "@/types/task";

export const ExtractDataWithAiTask = {
  type: TaskType.EXTRACT_DATA_WITH_AI,
  label: "Extract data with AI",
  icon: (props: LucideProps) => (
    <Brain className="stroke-rose-400" {...props} />
  ),
  inputs: [
    {
      name: "Content",
      type: TaskParamType.STRING,
      required: true,
      variant: "textarea",
    },
    {
      name: "Credentials",
      type: TaskParamType.CREDENTIAL,
      required: true,
    },
    {
      name: "Prompt",
      type: TaskParamType.STRING,
      required: true,
      variant: "textarea",
    },
  ] as const,
  outputs: [
    { name: "extractedData", type: TaskParamType.STRING },
  ] as const,
} satisfies WorkflowTask;
