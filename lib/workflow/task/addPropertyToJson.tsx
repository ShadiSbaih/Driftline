import { Database, type LucideProps } from "lucide-react";
import { TaskParamType, TaskType, type WorkflowTask } from "@/types/task";

export const AddPropertyToJsonTask = {
  type: TaskType.ADD_PROPERTY_TO_JSON,
  label: "Add property to JSON",
  icon: (props: LucideProps) => (
    <Database className="stroke-orange-400" {...props} />
  ),
  inputs: [
    {
      name: "JSON",
      type: TaskParamType.STRING,
      required: true,
      variant: "textarea",
    },
    {
      name: "propertyName",
      type: TaskParamType.STRING,
      required: true,
    },
    {
      name: "propertyValue",
      type: TaskParamType.STRING,
      required: true,
    },
  ] as const,
  outputs: [
    { name: "updatedJSON", type: TaskParamType.STRING },
  ] as const,
} satisfies WorkflowTask;
