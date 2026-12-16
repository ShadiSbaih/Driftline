import type { AppNode } from "@/types/appNode";
import type { Edge } from "@xyflow/react";
import { TaskRegistry } from "./task/registry";
import type {
  AppNodeMissingInputs,
  FlowToExecutionPlanValidationError,
  WorkflowExecutionPlan,
} from "@/types/workflow";

export type FlowToExecutionPlanType = {
  executionPlan?: WorkflowExecutionPlan;
  error?: FlowToExecutionPlanValidationError;
};

function getIncomers(node: AppNode, nodes: AppNode[], edges: Edge[]) {
  if (!node.id) return [];
  const incomersIds = new Set<string>();
  edges.forEach((edge) => {
    if (edge.target === node.id) {
      incomersIds.add(edge.source);
    }
  });
  return nodes.filter((n) => incomersIds.has(n.id));
}

export function flowToExecutionPlan(
  nodes: AppNode[],
  edges: Edge[]
): FlowToExecutionPlanType {
  const entryPoint = nodes.find(
    (node) => TaskRegistry[node.data.type].isEntryPoint
  );
  if (!entryPoint) {
    return {
      error: { type: "NO_ENTRY_POINT" },
    };
  }

  const planned = new Set<string>();
  const invalidInputs: AppNodeMissingInputs[] = [];
  const executionPlan: WorkflowExecutionPlan = [];

  const entryPointInputs = TaskRegistry[entryPoint.data.type].inputs;
  const invalidEntryPointInputs = getInvalidInputs(entryPoint, edges, planned);
  if (invalidEntryPointInputs.length > 0) {
    invalidInputs.push({
      nodeId: entryPoint.id,
      inputs: invalidEntryPointInputs,
    });
  }

  const queue = [entryPoint];
  planned.add(entryPoint.id);

  while (queue.length > 0) {
    const currentNode = queue.shift();
    if (!currentNode) continue;

    const phaseNodes: AppNode[] = [];
    const nextPhaseNodes: AppNode[] = [];

    // Find all nodes that can run after the current node
    const outgoingEdges = edges.filter((e) => e.source === currentNode.id);
    for (const edge of outgoingEdges) {
      const targetNode = nodes.find((n) => n.id === edge.target);
      if (!targetNode) continue;
      // A node can be planned only once all its incomers are planned
      const incomers = getIncomers(targetNode, nodes, edges);
      const allIncomersPlanned = incomers.every((incomer) =>
        planned.has(incomer.id)
      );
      if (!allIncomersPlanned) continue;

      const invalidInputsForNode = getInvalidInputs(
        targetNode,
        edges,
        planned
      );
      if (invalidInputsForNode.length > 0) {
        invalidInputs.push({
          nodeId: targetNode.id,
          inputs: invalidInputsForNode,
        });
      }
      if (!planned.has(targetNode.id)) {
        phaseNodes.push(targetNode);
        nextPhaseNodes.push(targetNode);
      }
    }

    for (const node of phaseNodes) {
      planned.add(node.id);
    }

    if (phaseNodes.length > 0) {
      executionPlan.push({
        phase: executionPlan.length + 1,
        nodes: phaseNodes.map((n) => n.id),
      });
    }

    queue.push(...nextPhaseNodes);
  }

  // The entry point itself is phase 1
  executionPlan.unshift({ phase: 1, nodes: [entryPoint.id] });
  // Re-number phases sequentially
  executionPlan.forEach((phase, index) => {
    phase.phase = index + 1;
  });

  if (invalidInputs.length > 0) {
    return {
      error: {
        type: "INVALID_INPUTS",
        invalidElements: invalidInputs,
      },
    };
  }

  return { executionPlan };
}

function getInvalidInputs(
  node: AppNode,
  edges: Edge[],
  planned: Set<string>
) {
  const invalidInputs: string[] = [];
  const inputs = TaskRegistry[node.data.type].inputs;
  for (const input of inputs) {
    const value = node.data.inputs[input.name];
    const isConnected = edges.some(
      (edge) =>
        edge.target === node.id && edge.targetHandle === input.name
    );
    if (isConnected) continue;
    if (!value && input.required) {
      invalidInputs.push(input.name);
    }
  }
  return invalidInputs;
}
