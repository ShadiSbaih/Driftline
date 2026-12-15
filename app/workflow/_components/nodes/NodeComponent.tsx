"use client";

import { memo } from "react";
import { useReactFlow, type NodeProps } from "@xyflow/react";
import { Copy, Trash2 } from "lucide-react";
import { TaskRegistry } from "@/lib/workflow/task/registry";
import { createFlowNode } from "@/lib/workflow/createFlowNode";
import type { AppNode } from "@/types/appNode";
import NodeCard from "./NodeCard";
import NodeHeader from "./NodeHeader";
import NodeInputs from "./NodeInputs";
import NodeOutputs from "./NodeOutputs";
import { Button } from "@/components/ui/button";

const NodeComponent = memo((props: NodeProps<AppNode>) => {
  const { id, data, selected } = props;
  const task = TaskRegistry[data.type];
  const { deleteElements, getNode, addNodes } = useReactFlow();

  const handleDelete = () => {
    deleteElements({ nodes: [{ id }] });
  };

  const handleDuplicate = () => {
    const node = getNode(id) as AppNode | undefined;
    if (!node) return;
    const newNode = createFlowNode(node.data.type, {
      x: node.position.x,
      y: node.position.y + (node.measured?.height ?? 0) + 20,
    });
    addNodes([newNode]);
  };

  return (
    <NodeCard nodeId={id} selected={!!selected}>
      <NodeHeader task={task} isEntryPoint={!!task.isEntryPoint}>
        {!task.isEntryPoint && (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={handleDuplicate}>
              <Copy size={12} />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleDelete}>
              <Trash2 size={12} />
            </Button>
          </div>
        )}
      </NodeHeader>
      <NodeInputs nodeId={id} task={task} />
      <NodeOutputs task={task} />
    </NodeCard>
  );
});

NodeComponent.displayName = "DriftlineNode";

export default NodeComponent;
