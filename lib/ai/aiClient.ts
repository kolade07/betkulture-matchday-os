import "server-only";

export type AiStructuredRequest = {
  model?: string;
  prompt: string;
  schemaName?: string;
  temperature?: number;
};

export type AiStructuredResponse<T> = {
  data?: T;
  rawText?: string;
};

export const aiClient = {
  isConfigured() {
    return Boolean(process.env.OPENAI_API_KEY);
  },
  async generateStructured<T>({ model = "gpt-4.1-mini", prompt, temperature = 0.2 }: AiStructuredRequest): Promise<AiStructuredResponse<T>> {
    if (!process.env.OPENAI_API_KEY) {
      return { rawText: "" };
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      body: JSON.stringify({
        input: prompt,
        model,
        temperature,
      }),
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      method: "POST",
    });

    if (!response.ok) {
      throw new Error(`AI request failed: ${response.status}`);
    }

    const json = await response.json() as { output_text?: string };
    const rawText = json.output_text ?? "";

    try {
      return { data: JSON.parse(rawText) as T, rawText };
    } catch {
      return { rawText };
    }
  },
};
