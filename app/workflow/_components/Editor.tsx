"use client";

import { ReactFlowProvider } from "@xyflow/react";
import type { Workflow } from "@/types/workflow";
import FlowEditor from "./FlowEditor";
import TopBar from "./topbar/TopBar";
import { FlowValidationProvider } from "./FlowValidationContext";

export default function Editor({ workflow }: { workflow: Workflow }) {
  return (
    <FlowValidationProvider>
      <ReactFlowProvider>
        <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
          <TopBar workflow={workflow} />
          <section className="flex min-h-0 flex-1 overflow-hidden">
            <FlowEditor workflow={workflow} />
          </section>
        </div>
      </ReactFlowProvider>
    </FlowValidationProvider>
  );
}
