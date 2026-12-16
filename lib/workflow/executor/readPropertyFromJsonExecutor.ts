import "server-only";
import type { ExecutorFunction } from "@/types/executor";
import type { ReadPropertyFromJsonTask } from "../task/readPropertyFromJson";

// READ_PROPERTY_FROM_JSON executor (notes-14).
// JSON.parse the JSON input, read propertyName, output propertyValue.
// "Property not found" when the key is absent.
export const ReadPropertyFromJsonExecutor: ExecutorFunction<
  typeof ReadPropertyFromJsonTask
> = async (environment) => {
  try {
    const json = environment.getInput("JSON");
    const propertyName = environment.getInput("propertyName");
    const parsed = JSON.parse(json);
    if (!(propertyName in parsed)) {
      environment.log.error("Property not found");
      return false;
    }
    const value = parsed[propertyName];
    environment.setOutput(
      "propertyValue",
      typeof value === "string" ? value : JSON.stringify(value)
    );
    environment.log.info(`Read property ${propertyName} from JSON`);
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to read property from JSON"
    );
    return false;
  }
};
