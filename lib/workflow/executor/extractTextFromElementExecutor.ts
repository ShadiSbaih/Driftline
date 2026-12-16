import "server-only";
import * as cheerio from "cheerio";
import type { ExecutorFunction } from "@/types/executor";
import type { ExtractTextFromElementTask } from "../task/extractTextFromElement";

// EXTRACT_TEXT_FROM_ELEMENT executor (notes-09 §1.7).
// Cheerio over the HTML input; `$(selector)` — error when the element
// is absent or has no text ("Element has no text" was the live failure
// on the quotes.toscrape.com login button).
export const ExtractTextFromElementExecutor: ExecutorFunction<
  typeof ExtractTextFromElementTask
> = async (environment) => {
  try {
    const html = environment.getInput("HTML");
    const selector = environment.getInput("selector");
    if (!html) {
      environment.log.error("HTML input is not set");
      return false;
    }
    if (!selector) {
      environment.log.error("Selector is not set");
      return false;
    }
    const $ = cheerio.load(html);
    const element = $(selector);
    if (element.length === 0) {
      environment.log.error("Element not found");
      return false;
    }
    const text = element.text().trim();
    if (!text) {
      environment.log.error("Element has no text");
      return false;
    }
    environment.setOutput("extracted text", text);
    environment.log.info("Text extracted from element");
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to extract text"
    );
    return false;
  }
};
