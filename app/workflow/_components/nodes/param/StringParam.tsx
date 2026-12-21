"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { ParamProps } from "./ParamProps";

export default function StringParam({
  param,
  value,
  updateValue,
  disabled,
  isInvalid,
}: ParamProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const [internalValue, setInternalValue] = useState(value ?? "");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestValueRef = useRef(value ?? "");
  const lastCommittedRef = useRef(value ?? "");

  // Keep the local value in sync when the prop changes (e.g. cleared on connect).
  useEffect(() => {
    const next = value ?? "";
    setInternalValue(next);
    latestValueRef.current = next;
    lastCommittedRef.current = next;
  }, [value]);

  // Flush pending debounced update on unmount.
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
        if (latestValueRef.current !== lastCommittedRef.current) {
          updateValue(latestValueRef.current);
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commitValue = (next: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (next !== lastCommittedRef.current) {
      lastCommittedRef.current = next;
      updateValue(next);
    }
  };

  const handleChange = (next: string) => {
    setInternalValue(next);
    latestValueRef.current = next;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => commitValue(next), 180);
  };

  const handleBlur = () => {
    commitValue(internalValue);
  };

  return (
    <div className="nodrag nopan w-full space-y-1">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="flex text-xs">
          {param.name}
          {param.required && <span className="ml-1 text-alert-red">*</span>}
        </Label>
        {disabled && (
          <span className="text-[10px] text-muted-foreground">Connected</span>
        )}
      </div>
      {param.variant === "textarea" ? (
        <Textarea
          id={id}
          rows={3}
          value={internalValue}
          onChange={(event) => handleChange(event.target.value)}
          onBlur={handleBlur}
          disabled={disabled}
          aria-invalid={isInvalid || undefined}
          aria-describedby={isInvalid ? errorId : undefined}
          placeholder={disabled ? "Provided by connected node" : undefined}
          className={cn(
            "nowheel max-h-40 resize-y text-xs",
            isInvalid && "border-alert-red bg-alert-red/10 focus-visible:ring-alert-red"
          )}
        />
      ) : (
        <Input
          id={id}
          value={internalValue}
          onChange={(event) => handleChange(event.target.value)}
          onBlur={handleBlur}
          disabled={disabled}
          aria-invalid={isInvalid || undefined}
          aria-describedby={isInvalid ? errorId : undefined}
          placeholder={disabled ? "Provided by connected node" : undefined}
          className={cn(
            "text-xs",
            isInvalid && "border-alert-red bg-alert-red/10 focus-visible:ring-alert-red"
          )}
        />
      )}
      {isInvalid && (
        <p id={errorId} className="text-[11px] text-alert-red">
          Required — enter a value or connect an upstream node
        </p>
      )}
      {param.helperText && (
        <p className="text-xs text-muted-foreground">{param.helperText}</p>
      )}
    </div>
  );
}
