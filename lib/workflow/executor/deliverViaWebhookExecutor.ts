import "server-only";
import type { ExecutorFunction } from "@/types/executor";
import type { DeliverViaWebhookTask } from "../task/deliverViaWebhook";
import { assertPublicUrl } from "../urlGuard";

// DELIVER_VIA_WEBHOOK executor (notes-13).
// fetch POST to the Target URL. The body is the user-provided Body
// input when set, otherwise the collected outputs of the workflow so
// far. Non-200 → log + return false (tested on camera against
// https://httpbin.org/post). The logger object-vs-string bug from the
// video is avoided by stringifying the response body.
export const DeliverViaWebhookExecutor: ExecutorFunction<
  typeof DeliverViaWebhookTask
> = async (environment) => {
  try {
    const url = environment.getInput("Target URL");
    if (!url) {
      environment.log.error("Target URL is not set");
      return false;
    }
    await assertPublicUrl(url);
    const bodyInput = environment.getInput("Body");
    const body =
      bodyInput ||
      JSON.stringify(
        Object.fromEntries(
          Object.entries(environment.phases).map(([nodeId, phase]) => [
            nodeId,
            phase.outputs,
          ])
        )
      );
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    const responseBody = await response.text();
    if (!response.ok) {
      environment.log.error(
        `Webhook failed with status ${response.status}: ${responseBody}`
      );
      return false;
    }
    environment.log.info(
      `Webhook delivered: ${JSON.stringify(responseBody, null, 2)}`
    );
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to deliver webhook"
    );
    return false;
  }
};
