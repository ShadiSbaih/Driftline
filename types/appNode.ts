import type { Node } from "@xyflow/react";
import type { TaskType } from "./task";

export interface AppNodeData {
  [key: string]: any;
  type: TaskType;
  inputs: Record<string, string>;
}

export interface AppNode extends Node<AppNodeData> {
  data: AppNodeData;
}

export type AppEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  animated?: boolean;
};
