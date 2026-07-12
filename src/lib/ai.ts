// AI wrapper — uses GitHub Models API (OpenAI-compatible endpoint)
// Model: gpt-4o-mini via Azure AI inference

import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://models.inference.ai.azure.com",
  apiKey: process.env.GITHUB_TOKEN || "",
});

export async function generateText(prompt: string): Promise<string> {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an expert content strategist and copywriter helping creators produce high-quality content. Be specific, creative, and actionable. Avoid filler words and generic phrases.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 1000,
      temperature: 0.8,
    });

    return response.choices[0]?.message?.content?.trim() || "No output generated.";
  } catch (error: unknown) {
    console.error("AI generation error:", error);
    const message = error instanceof Error ? error.message : "AI service unavailable.";
    throw new Error(message);
  }
}

// Resolve a prompt template with actual input values
export function resolvePrompt(
  template: string,
  inputs: Record<string, string>,
  previousOutputs: Record<string, string> = {}
): string {
  let resolved = template;

  // Replace user inputs
  for (const [key, value] of Object.entries(inputs)) {
    resolved = resolved.replaceAll(`{${key}}`, value || `[${key}]`);
  }

  // Replace references to previous step outputs
  for (const [stepId, output] of Object.entries(previousOutputs)) {
    resolved = resolved.replaceAll(`{${stepId}}`, output);
  }

  return resolved;
}
