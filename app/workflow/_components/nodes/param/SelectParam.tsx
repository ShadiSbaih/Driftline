"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { ParamProps } from "./ParamProps";

export type OptionType = {
  label: string;
  value: string;
};

export default function SelectParam({
  param,
  value,
  updateValue,
  disabled,
  isInvalid,
}: ParamProps) {
  const id = useId();
  const options = (param.options ?? []) as OptionType[];

  return (
    <div className="nodrag nopan w-full space-y-1">
      <Label htmlFor={id} className="flex text-xs">
        {param.name}
        {param.required && <span className="ml-1 text-alert-red">*</span>}
      </Label>
      <Select
        value={value || undefined}
        onValueChange={updateValue}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          aria-invalid={isInvalid || undefined}
          className={cn(
            isInvalid && "border-alert-red bg-alert-red/10 focus-visible:ring-alert-red"
          )}
        >
          <SelectValue placeholder="Select an option" />
        </SelectTrigger>
        <SelectContent className="nowheel">
          {options.length === 0 ? (
            <div className="px-2 py-1.5 text-xs text-muted-foreground">
              No options available
            </div>
          ) : (
            options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      {isInvalid && (
        <p className="text-[11px] text-alert-red">Required — select an option</p>
      )}
      {param.helperText && (
        <p className="text-xs text-muted-foreground">{param.helperText}</p>
      )}
    </div>
  );
}
