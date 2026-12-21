import "server-only";
import type { ExecutorFunction } from "@/types/executor";
import type { FillInputTask } from "../task/fillInput";

// FILL_INPUT executor (notes-13). Puppeteer page.type().
// The temporary waitFor(3000) the tutorial added while demoing was
// removed again on camera — it is not here.
export const FillInputExecutor: ExecutorFunction<
  typeof FillInputTask
> = async (environment) => {
  try {
    const selector = environment.getInput("Selector");
    const value = environment.getInput("Value");
    const page = await environment.getPage();
    await page.type(selector, value);
    environment.log.info(`Filled input ${selector}`);
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to fill input"
    );
    return false;
  }
};
