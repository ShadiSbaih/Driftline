import "server-only";
import { TaskType } from "@/types/task";
import type { RegistryType } from "@/types/executor";
import { LaunchBrowserExecutor } from "./launchBrowserExecutor";
import { PageToHtmlExecutor } from "./pageToHtmlExecutor";
import { ExtractTextFromElementExecutor } from "./extractTextFromElementExecutor";
import { FillInputExecutor } from "./fillInputExecutor";
import { ClickElementExecutor } from "./clickElementExecutor";
import { WaitForElementExecutor } from "./waitForElementExecutor";
import { DeliverViaWebhookExecutor } from "./deliverViaWebhookExecutor";
import { ExtractDataWithAiExecutor } from "./extractDataWithAiExecutor";
import { ReadPropertyFromJsonExecutor } from "./readPropertyFromJsonExecutor";
import { AddPropertyToJsonExecutor } from "./addPropertyToJsonExecutor";
import { NavigateToUrlExecutor } from "./navigateToUrlExecutor";
import { ScrollToElementExecutor } from "./scrollToElementExecutor";

// Executor registry (notes-08/09). Executors are split from the
// frontend tasks because they hold server-only code (Puppeteer, DB,
// crypto). The tutorial rejected a switch statement for this registry.
export const ExecutorRegistry: RegistryType = {
  [TaskType.LAUNCH_BROWSER]: LaunchBrowserExecutor,
  [TaskType.PAGE_TO_HTML]: PageToHtmlExecutor,
  [TaskType.EXTRACT_TEXT_FROM_ELEMENT]: ExtractTextFromElementExecutor,
  [TaskType.FILL_INPUT]: FillInputExecutor,
  [TaskType.CLICK_ELEMENT]: ClickElementExecutor,
  [TaskType.WAIT_FOR_ELEMENT]: WaitForElementExecutor,
  [TaskType.DELIVER_VIA_WEBHOOK]: DeliverViaWebhookExecutor,
  [TaskType.EXTRACT_DATA_WITH_AI]: ExtractDataWithAiExecutor,
  [TaskType.READ_PROPERTY_FROM_JSON]: ReadPropertyFromJsonExecutor,
  [TaskType.ADD_PROPERTY_TO_JSON]: AddPropertyToJsonExecutor,
  [TaskType.NAVIGATE_TO_URL]: NavigateToUrlExecutor,
  [TaskType.SCROLL_TO_ELEMENT]: ScrollToElementExecutor,
};
