"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  useReactFlow,
  type EdgeProps,
} from "@xyflow/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DeletableEdge(props: EdgeProps) {
  const [edgePath, labelX, labelY] = getSmoothStepPath(props);
  const { setEdges } = useReactFlow();

  return (
    <>
      <BaseEdge
        path={edgePath}
        markerEnd={props.markerEnd}
        style={{
          ...props.style,
          strokeWidth: props.selected ? 2.5 : 2,
        }}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: "all",
          }}
          className="nodrag nopan"
        >
          <Button
            variant="outline"
            size="icon"
            title="Remove connection"
            aria-label="Remove connection"
            className="h-6 w-6 rounded-full border-border bg-card surface-inset transition-all hover:scale-110 hover:border-destructive hover:bg-destructive hover:text-destructive-foreground [&_svg]:size-3"
            onClick={() =>
              setEdges((edges) => edges.filter((edge) => edge.id !== props.id))
            }
          >
            <X />
          </Button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
