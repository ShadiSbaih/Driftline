"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { AppNodeMissingInputs } from "@/types/workflow";

type FlowValidationContextType = {
  invalidInputs: AppNodeMissingInputs[];
  setInvalidInputs: (inputs: AppNodeMissingInputs[]) => void;
  clearInvalidInputs: () => void;
};

const FlowValidationContext = createContext<FlowValidationContextType | null>(
  null
);

export function FlowValidationProvider({ children }: { children: ReactNode }) {
  const [invalidInputs, setInvalidInputs] = useState<AppNodeMissingInputs[]>(
    []
  );

  const clearInvalidInputs = () => setInvalidInputs([]);

  return (
    <FlowValidationContext.Provider
      value={{ invalidInputs, setInvalidInputs, clearInvalidInputs }}
    >
      {children}
    </FlowValidationContext.Provider>
  );
}

export function useFlowValidation() {
  const context = useContext(FlowValidationContext);
  if (!context) {
    throw new Error("useFlowValidation must be used within FlowValidationProvider");
  }
  return context;
}
