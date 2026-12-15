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
        <div className="flex flex-col w-full h-full overflow-hidden">
          <TopBar workflow={workflow} />
          <section className="flex h-full overflow-hidden">
            <FlowEditor workflow={workflow} />
          </section>
        </div>
      </ReactFlowProvider>
    </FlowValidationProvider>
  );
}
