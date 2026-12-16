import "server-only";
import type { ExecutorFunction } from "@/types/executor";
import type { LaunchBrowserTask } from "../task/launchBrowser";
import { launchBrowser, authenticateProxy } from "../browser";
import { assertPublicUrl } from "../urlGuard";

// LAUNCH_BROWSER executor (notes-08/09).
// Launches a browser (local Puppeteer, or BrightData Scraping Browser
// when BRIGHTDATA_WS_URL is set), opens a page and navigates to the
// Website Url. The browser instance lives in the environment, not in
// JSON — the phase outputs stay `{}` for this task (as on camera).
export const LaunchBrowserExecutor: ExecutorFunction<
  typeof LaunchBrowserTask
> = async (environment) => {
  try {
    const url = environment.getInput("Website Url");
    if (!url) {
      environment.log.error("Website Url is not set");
      return false;
    }
    await assertPublicUrl(url);
    const browser = await launchBrowser();
    environment.setBrowser(browser);
    const page = await browser.newPage();
    await authenticateProxy(page);
    environment.setPage(page);
    await page.goto(url, { waitUntil: "domcontentloaded" });
    environment.log.info(`Browser launched and navigated to ${url}`);
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to launch browser"
    );
    return false;
  }
};
