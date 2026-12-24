"use client";

import { useId } from "react";
import Link from "next/link";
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

// Radix Select does not allow an empty item value. Credential names have at
// most 30 characters, so this longer text can never be a real name.
const NO_CREDENTIAL = "__no_credential_selected_for_this_step__";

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
  const credentials = credentialsQuery.data ?? [];

  return (
    <div className="nodrag nopan w-full space-y-1">
      <Label htmlFor={id} className="flex text-xs">
        {param.name}
        {param.required && <span className="ml-1 text-alert-red">*</span>}
      </Label>
      <Select
        value={value ?? ""}
        onValueChange={(next) => updateValue(next === NO_CREDENTIAL ? "" : next)}
        disabled={disabled || credentialsQuery.isLoading}
      >
        <SelectTrigger
          id={id}
          aria-invalid={isInvalid || undefined}
          className={cn(
            isInvalid && "border-alert-red bg-alert-red/10 focus-visible:ring-alert-red"
          )}
        >
          <SelectValue
            placeholder={
              credentialsQuery.isLoading
                ? "Loading credentials..."
                : "Select a credential"
            }
          />
        </SelectTrigger>
        <SelectContent className="nowheel">
          {!param.required && value && (
            <SelectItem value={NO_CREDENTIAL}>No credential</SelectItem>
          )}
          {credentialsQuery.isError ? (
            <div className="px-2 py-2 text-xs text-alert-red">
              Failed to load credentials.{" "}
              <button
                type="button"
                className="underline"
                onClick={() => credentialsQuery.refetch()}
              >
                Retry
              </button>
            </div>
          ) : credentials.length === 0 ? (
            <div className="px-2 py-2 text-xs text-muted-foreground">
              No credentials yet.{" "}
              <Link href="/credentials" className="text-ember-orange underline">
                Create one
              </Link>
            </div>
          ) : (
            credentials.map((credential: { id: string; name: string }) => (
              <SelectItem key={credential.id} value={credential.name}>
                {credential.name}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      {isInvalid && (
        <p className="text-[11px] text-alert-red">
          Required — select a credential
        </p>
      )}
      {param.helperText && (
        <p className="text-xs text-muted-foreground">{param.helperText}</p>
      )}
    </div>
  );
}
