"use client";

import { useId } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { getCredentials } from "@/actions/credentials/getCredentials";
import type { ParamProps } from "./ParamProps";

// RECONSTRUCTION: there is no evidence in the tutorial for how credentials
// are selected in task params (notes-13 §9 / SYNTHESIS §17). This wires a
// shadcn Select to the getCredentials server action and stores the chosen
// credential's name as the param value, mirroring SelectParam.
export default function CredentialParam({
  param,
  value,
  updateValue,
  disabled,
  isInvalid,
}: ParamProps) {
  const id = useId();
  const credentialsQuery = useQuery({
    queryKey: ["credentials"],
    queryFn: () => getCredentials(),
  });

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
          <SelectValue placeholder="Select a credential" />
        </SelectTrigger>
        <SelectContent>
          {credentialsQuery.data?.map(
            (credential: { id: string; name: string }) => (
              <SelectItem key={credential.id} value={credential.name}>
                {credential.name}
              </SelectItem>
            )
          )}
        </SelectContent>
      </Select>
      {param.helperText && (
        <p className="text-xs text-muted-foreground">{param.helperText}</p>
      )}
    </div>
  );
}
