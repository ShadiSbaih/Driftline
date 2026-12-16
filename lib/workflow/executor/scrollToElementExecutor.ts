import "server-only";
import type { ExecutorFunction } from "@/types/executor";
import type { ScrollToElementTask } from "../task/scrollToElement";

// SCROLL_TO_ELEMENT executor (notes-14).
// page.evaluate with document.querySelector; throws Error("Element not
// found") when absent; scrolls to getBoundingClientRect().top +
// window.scrollY via window.scrollTo.
export const ScrollToElementExecutor: ExecutorFunction<
  typeof ScrollToElementTask
> = async (environment) => {
  try {
    const selector = environment.getInput("Selector");
    const page = await environment.getPage();
    await page.evaluate((sel: string) => {
      const element = document.querySelector(sel);
      if (!element) throw new Error("Element not found");
      const top = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: "smooth" });
    }, selector);
    environment.log.info(`Scrolled to element ${selector}`);
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to scroll to element"
    );
    return false;
  }
};
