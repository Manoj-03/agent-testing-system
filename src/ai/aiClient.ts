import dotenv from "dotenv";

dotenv.config();

export interface AIResponse {
  content: string;
}

export class AIClient {
  private readonly baseUrl: string;
  private readonly model: string;

  constructor() {
    this.baseUrl =
      process.env.LOCAL_LLM_URL || "http://localhost:11434";

    this.model =
      process.env.LOCAL_LLM_MODEL || "llama3.1:8b";
  }

  async generateResponse(prompt: string): Promise<string> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: this.model,
            messages: [
              {
                role: "user",
                content: prompt,
              },
            ],
            format: "json",
            stream: false,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Ollama request failed: ${response.status}`
        );
      }

      const data: any = await response.json();

      return (
        data?.message?.content ||
        "No response returned from model."
      );
    } catch (error: any) {
      console.error(
        "AI Client Error:",
        error.message
      );

      throw error;
    }
  }
}

export const aiClient = new AIClient();
