import "server-only";
import type { ExecutorFunction } from "@/types/executor";
import type { WaitForElementTask } from "../task/waitForElement";

// WAIT_FOR_ELEMENT executor (notes-13).
// page.waitForSelector with `visible`/`hidden` from the Visibility
// SELECT input ("visible"/"hidden" strings). The timeout option was
// removed on camera — the 30 s default applies.
export const WaitForElementExecutor: ExecutorFunction<
  typeof WaitForElementTask
> = async (environment) => {
  try {
    const selector = environment.getInput("Selector");
    const visibility = environment.getInput("Visibility") || "visible";
    const page = await environment.getPage();
    await page.waitForSelector(selector, {
      visible: visibility === "visible",
      hidden: visibility === "hidden",
      timeout: 30000,
    });
    environment.log.info(`Element ${selector} is ${visibility}`);
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to wait for element"
    );
    return false;
  }
};
