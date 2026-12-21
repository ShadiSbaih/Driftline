import "server-only";
import OpenAI from "openai";
import { prisma } from "@/lib/prisma";
import { symmetricDecrypt } from "@/lib/encryption";
import type { ExecutorFunction } from "@/types/executor";
import type { ExtractDataWithAiTask } from "../task/extractDataWithAi";

// EXTRACT_DATA_WITH_AI executor (notes-14).
// Inputs: Content, Credentials (name of a stored credential holding the
// OpenAI API key), Prompt. The credential is looked up by userId+name
// and decrypted; "Credential not found" / "Cannot decrypt credential"
// are the tutorial's error paths.
// The REAL OpenAI implementation falls in the 12:27-12:34 transcript
// gap — only the mocked version + the OpenAI preamble survive (GPT-4o
// mini). So: when an API key is available (credential or
// OPENAI_API_KEY env), the real gpt-4o-mini call runs; otherwise the
// tutorial's mocked extraction runs (mockExtractedData with
// usernameSelector/passwordSelector/loginSelector).
const mockExtractedData = {
  usernameSelector: "#username",
  passwordSelector: "#password",
  loginSelector: "input[type='submit']",
};

export const ExtractDataWithAiExecutor: ExecutorFunction<
  typeof ExtractDataWithAiTask
> = async (environment) => {
  try {
    const content = environment.getInput("Content");
    const credentialName = environment.getInput("Credentials");
    const prompt = environment.getInput("Prompt");
    if (!content || !prompt) {
      environment.log.error("Content and Prompt are required");
      return false;
    }

    const baseURL = process.env.AI_BASE_URL || undefined;
    const model = process.env.AI_MODEL || "gpt-4o-mini";

    let apiKey = process.env.AI_API_KEY ?? process.env.OPENAI_API_KEY ?? null;
    if (credentialName) {
      const credential = await prisma.credential.findUnique({
        where: { userId_name: { userId: environment.userId, name: credentialName } },
      });
      if (!credential) {
        environment.log.error("Credential not found");
        return false;
      }
      try {
        apiKey = symmetricDecrypt(credential.value);
      } catch {
        environment.log.error("Cannot decrypt credential");
        return false;
      }
    }

    // Local OpenAI-compatible servers (e.g. Ollama) ignore apiKey; allow
    // keyless execution only when AI_BASE_URL targets localhost/loopback.
    const isLocalBaseUrl =
      Boolean(baseURL) &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(baseURL!);

    if (!apiKey && !isLocalBaseUrl) {
      // Keyless fallback — preserve ADR-002 mocked extraction.
      environment.log.info("No AI API key available, using mocked extraction");
      environment.setOutput("extractedData", JSON.stringify(mockExtractedData));
      return true;
    }

    const openai = new OpenAI({
      apiKey: apiKey || "ollama",
      ...(baseURL ? { baseURL } : {}),
    });
    const response = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a web scraping assistant. Extract the requested data from the provided content and respond with valid JSON only.",
        },
        { role: "user", content: `Prompt: ${prompt}\n\nContent:\n${content}` },
      ],
      response_format: { type: "json_object" },
    });
    const extracted = response.choices[0]?.message?.content ?? "{}";
    environment.setOutput("extractedData", extracted);
    environment.log.info(`Data extracted with AI (${model})`);
    return true;
  } catch (error) {
    environment.log.error(
      error instanceof Error ? error.message : "Failed to extract data with AI"
    );
    return false;
  }
};
