"use client";

import { useCallback, useState } from "react";
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  Controls,
  MiniMap,
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { TaskRegistry } from "@/lib/workflow/task/registry";
import { createFlowNode } from "@/lib/workflow/createFlowNode";
import type { AppNode } from "@/types/appNode";
import { TaskType } from "@/types/task";
import type { Workflow } from "@/types/workflow";
import NodeComponent from "./nodes/NodeComponent";
import TaskMenu from "./TaskMenu";
import DeletableEdge from "./edges/DeletableEdge";

const nodeTypes = {
  DriftlineNode: NodeComponent,
};

const edgeTypes = {
  default: DeletableEdge,
};

const snapGrid: [number, number] = [20, 20];
const fitViewOptions = { padding: 0.35, maxZoom: 1 };

function getInitialFlow(workflow: Workflow): {
  nodes: AppNode[];
  edges: Edge[];
} {
  try {
    const flow = JSON.parse(workflow.definition);
    if (flow && Array.isArray(flow.nodes) && flow.nodes.length > 0) {
      return {
        nodes: flow.nodes as AppNode[],
        edges: (flow.edges ?? []) as Edge[],
      };
    }
  } catch {
    // Empty / "TODO" / invalid definition — fall through to the default node.
  }
  return { nodes: [createFlowNode(TaskType.LAUNCH_BROWSER)], edges: [] };
}

/** DFS from `startId` following outgoing edges; true if `targetId` is reachable. */
function canReach(
  startId: string,
  targetId: string,
  edges: Edge[],
  visited = new Set<string>()
): boolean {
  if (startId === targetId) return true;
  if (visited.has(startId)) return false;
  visited.add(startId);
  for (const edge of edges) {
    if (edge.source === startId && canReach(edge.target, targetId, edges, visited)) {
      return true;
    }
  }
  return false;
}

export default function FlowEditor({ workflow }: { workflow: Workflow }) {
  const [initialFlow] = useState(() => getInitialFlow(workflow));
  const [nodes, setNodes, onNodesChange] = useNodesState<AppNode>(initialFlow.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initialFlow.edges);
  const { screenToFlowPosition, getNode, getNodes, updateNodeData, setCenter } =
    useReactFlow<AppNode, Edge>();

  const handleAddTask = useCallback(
    (type: TaskType) => {
      if (!TaskRegistry[type]) return;
      const existing = getNodes();
      const lastNode = existing[existing.length - 1];
      const position = lastNode
        ? { x: lastNode.position.x + 400, y: lastNode.position.y }
        : { x: 100, y: 100 };
      const newNode = createFlowNode(type, position);
      setNodes((nds) =>
        nds.map((n) => ({ ...n, selected: false })).concat({ ...newNode, selected: true })
      );
      setTimeout(() => {
        setCenter(position.x + 170, position.y + 100, { zoom: 0.9, duration: 350 });
      }, 50);
    },
    [getNodes, setNodes, setCenter]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData("application/reactflow") as TaskType;
      if (!type || !TaskRegistry[type]) return;
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      const newNode = createFlowNode(type, position);
      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, animated: true }, eds));
      // Clear the target input's typed value — the value now comes from the edge.
      if (connection.target && connection.targetHandle) {
        const targetNode = getNode(connection.target);
        if (targetNode) {
          updateNodeData(connection.target, {
            inputs: {
              ...targetNode.data.inputs,
              [connection.targetHandle]: "",
            },
          });
        }
      }
    },
    [setEdges, getNode, updateNodeData]
  );

  const isValidConnection = useCallback(
    (connection: Connection | Edge) => {
      if (!connection.source || !connection.target) return false;
      // No self-connections.
      if (connection.source === connection.target) return false;
      const sourceNode = nodes.find((node) => node.id === connection.source);
      const targetNode = nodes.find((node) => node.id === connection.target);
      if (!sourceNode || !targetNode) return false;
      // Type match between the connected output and input.
      const sourceTask = TaskRegistry[sourceNode.data.type];
      const targetTask = TaskRegistry[targetNode.data.type];
      const sourceOutput = sourceTask.outputs.find(
        (output) => output.name === connection.sourceHandle
      );
      const targetInput = targetTask.inputs.find(
        (input) => input.name === connection.targetHandle
      );
      if (!sourceOutput || !targetInput) return false;
      if (sourceOutput.type !== targetInput.type) {
        return false;
      }
      // Cycle detection: the new edge source -> target is invalid if the
      // target can already reach the source (React Flow docs "preventing cycles").
      if (canReach(connection.target, connection.source, edges)) return false;
      return true;
    },
    [nodes, edges]
  );

  return (
    <main className="flex min-h-0 w-full flex-1 overflow-hidden">
      <TaskMenu onAddTask={handleAddTask} />
      <div className="min-w-0 flex-1 h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDragOver={onDragOver}
          onDrop={onDrop}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          connectionLineType={ConnectionLineType.SmoothStep}
          isValidConnection={isValidConnection}
          deleteKeyCode={["Backspace", "Delete"]}
          fitView
          fitViewOptions={fitViewOptions}
          snapToGrid
          snapGrid={snapGrid}
        >
          <Controls position="bottom-left" showInteractive={false} />
          <MiniMap
            position="bottom-right"
            pannable
            zoomable
            className="!rounded-lg !border !border-border !bg-card/90"
            maskColor="hsl(var(--background) / 0.65)"
            nodeColor="hsl(var(--muted-foreground) / 0.5)"
          />
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="hsl(var(--muted-foreground) / 0.25)"
          />
        </ReactFlow>
      </div>
    </main>
  );
}
