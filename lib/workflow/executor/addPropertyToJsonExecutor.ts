import "server-only";
import type { ExecutorFunction } from "@/types/executor";
import type { AddPropertyToJsonTask } from "../task/addPropertyToJson";

// ADD_PROPERTY_TO_JSON executor (notes-14).
// json[propertyName] = propertyValue; output updatedJSON. This is the
// incremental-JSON chaining pattern the tutorial uses to build up the
// AI-extracted data before sending it to the webhook.
export const AddPropertyToJsonExecutor: ExecutorFunction<
  typeof AddPropertyToJsonTask
> = async (environment) => {
  try {
    const json = environment.getInput("JSON");
    const propertyName = environment.getInput("propertyName");
    const propertyValue = environment.getInput("propertyValue");
    const parsed = JSON.parse(json);
    parsed[propertyName] = propertyValue;
    environment.setOutput("updatedJSON", JSON.stringify(parsed));
    environment.log.info(`Added property ${propertyName} to JSON`);
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to add property to JSON"
    );
    return false;
  }
};
