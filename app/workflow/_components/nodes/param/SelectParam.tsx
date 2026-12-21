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
    <div className="space-y-1 w-full">
      <Label htmlFor={id} className="text-xs flex">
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
          className={cn(isInvalid && "bg-destructive/30 border-destructive")}
        >
          <SelectValue placeholder="Select an option" />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {param.helperText && (
        <p className="text-xs text-muted-foreground">{param.helperText}</p>
      )}
    </div>
  );
}
