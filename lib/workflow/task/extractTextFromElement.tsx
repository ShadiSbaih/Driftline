import { TextQuote, type LucideProps } from "lucide-react";
import { TaskParamType, TaskType, type WorkflowTask } from "@/types/task";

export const ExtractTextFromElementTask = {
  type: TaskType.EXTRACT_TEXT_FROM_ELEMENT,
  label: "Extract text from element",
  icon: (props: LucideProps) => (
    <TextQuote className="stroke-rose-400" {...props} />
  ),
  inputs: [
    {
      name: "HTML",
      type: TaskParamType.STRING,
      required: true,
      variant: "textarea",
    },
    {
      name: "selector",
      type: TaskParamType.STRING,
      helperText: "a string that identifies an element in the DOM",
      required: true,
    },
  ] as const,
  outputs: [
    { name: "extracted text", type: TaskParamType.STRING },
  ] as const,
} satisfies WorkflowTask;
