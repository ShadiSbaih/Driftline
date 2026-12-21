"use client";

import { useEffect, useId, useState } from "react";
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
  const [internalValue, setInternalValue] = useState(value ?? "");

  // Keep the local value in sync when the prop changes (e.g. cleared on connect).
  useEffect(() => {
    setInternalValue(value ?? "");
  }, [value]);

  const handleBlur = () => {
    if (internalValue !== value) {
      updateValue(internalValue);
    }
  };

  return (
    <div className="space-y-1 w-full">
      <Label htmlFor={id} className="text-xs flex">
        {param.name}
        {param.required && <span className="ml-1 text-alert-red">*</span>}
      </Label>
      {param.variant === "textarea" ? (
        <Textarea
          id={id}
          value={internalValue}
          onChange={(event) => setInternalValue(event.target.value)}
          onBlur={handleBlur}
          disabled={disabled}
          className={cn(isInvalid && "bg-destructive/30 border-destructive")}
        />
      ) : (
        <Input
          id={id}
          value={internalValue}
          onChange={(event) => setInternalValue(event.target.value)}
          onBlur={handleBlur}
          disabled={disabled}
          className={cn(isInvalid && "bg-destructive/30 border-destructive")}
        />
      )}
      {param.helperText && (
        <p className="text-xs text-muted-foreground">{param.helperText}</p>
      )}
    </div>
  );
}
