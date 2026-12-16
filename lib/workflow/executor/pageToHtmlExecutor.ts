import "server-only";
import type { ExecutorFunction } from "@/types/executor";
import type { PageToHtmlTask } from "../task/pageToHtml";

// PAGE_TO_HTML executor (notes-09).
// Reads the current page's HTML and stores it as the "HTML" output,
// passing the browser instance along as "Web page".
export const PageToHtmlExecutor: ExecutorFunction<
  typeof PageToHtmlTask
> = async (environment) => {
  try {
    const page = await environment.getPage();
    const html = await page.content();
    environment.setOutput("HTML", html);
    environment.log.info("Page HTML extracted");
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to get page HTML"
    );
    return false;
  }
};
