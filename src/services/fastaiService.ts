export interface FastAIHistoryItem {
  role: "user" | "model";
  parts: { text: string }[];
}

export interface FastAIResponse {
  text: string;
  functionCalls?: { name: string; args: Record<string, any> }[];
}

export const FastAIService = {
  async generateReply(prompt: string, history: FastAIHistoryItem[]): Promise<FastAIResponse> {
    try {
      const response = await fetch("/api/mistral", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt,
          history: history.map(h => ({ role: h.role === 'model' ? 'assistant' : 'user', content: h.parts[0].text }))
        })
      });
      const data = await response.json();
      return {
        text: data.choices[0].message.content
      };
    } catch (error) {
      console.error("FastAIService Error:", error);
      return { text: "Désolé, je rencontre une difficulté technique." };
    }
  }
};
