import "server-only";
import type { ExecutorFunction } from "@/types/executor";
import type { ClickElementTask } from "../task/clickElement";

// CLICK_ELEMENT executor.
// The executor itself falls in the 11:13-11:19 transcript gap; this is
// the standard Puppeteer implementation the tutorial's other browser
// executors imply (page.click on the Selector input).
export const ClickElementExecutor: ExecutorFunction<
  typeof ClickElementTask
> = async (environment) => {
  try {
    const selector = environment.getInput("Selector");
    const page = await environment.getPage();
    await page.click(selector);
    environment.log.info(`Clicked element ${selector}`);
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to click element"
    );
    return false;
  }
};
