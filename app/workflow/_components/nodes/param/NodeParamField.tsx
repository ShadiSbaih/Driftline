"use client";

import { TaskParamType } from "@/types/task";
import type { ParamProps } from "./ParamProps";
import StringParam from "./StringParam";
import SelectParam from "./SelectParam";
import BrowserInstanceParam from "./BrowserInstanceParam";
import CredentialParam from "./CredentialParam";

export default function NodeParamField({
  param,
  value,
  updateValue,
  disabled,
  isInvalid,
}: ParamProps) {
  switch (param.type) {
    case TaskParamType.STRING:
      return (
        <StringParam
          param={param}
          value={value}
          updateValue={updateValue}
          disabled={disabled}
          isInvalid={isInvalid}
        />
      );
    case TaskParamType.SELECT:
      return (
        <SelectParam
          param={param}
          value={value}
          updateValue={updateValue}
          disabled={disabled}
          isInvalid={isInvalid}
        />
      );
    case TaskParamType.BROWSER_INSTANCE:
      return <BrowserInstanceParam param={param} value={value} updateValue={updateValue} />;
    case TaskParamType.CREDENTIAL:
      return (
        <CredentialParam
          param={param}
          value={value}
          updateValue={updateValue}
          disabled={disabled}
          isInvalid={isInvalid}
        />
      );
    default:
      return <div>Not implemented</div>;
  }
}
