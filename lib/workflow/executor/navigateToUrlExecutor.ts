import "server-only";
import type { ExecutorFunction } from "@/types/executor";
import type { NavigateToUrlTask } from "../task/navigateToUrl";
import { assertPublicUrl } from "../urlGuard";

// NAVIGATE_TO_URL executor (notes-14). page.goto(url), "Visited URL" log.
export const NavigateToUrlExecutor: ExecutorFunction<
  typeof NavigateToUrlTask
> = async (environment) => {
  try {
    const url = environment.getInput("URL");
    if (!url) {
      environment.log.error("URL is not set");
      return false;
    }
    await assertPublicUrl(url);
    const page = await environment.getPage();
    await page.goto(url, { waitUntil: "domcontentloaded" });
    environment.log.info(`Visited URL ${url}`);
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to navigate to URL"
    );
    return false;
  }
};
