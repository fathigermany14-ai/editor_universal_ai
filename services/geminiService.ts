import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GenerationConfig, Message, ModelType } from "../types";

// Initialize the client. API_KEY is assumed to be in process.env
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateResponseStream = async (
  messages: Message[],
  config: GenerationConfig,
  onChunk: (text: string) => void
): Promise<string> => {
  try {
    // Filter out system messages from history as they are passed via config
    const history = messages
      .filter(m => m.role !== 'system')
      .map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

    // The last message is the new prompt
    const lastMsg = history.pop();
    if (!lastMsg) return "";

    const chat = ai.chats.create({
      model: config.model,
      messages: history, // Previous history
      config: {
        temperature: config.temperature,
        topP: config.topP,
        topK: config.topK,
        maxOutputTokens: config.maxOutputTokens,
        systemInstruction: config.systemInstruction,
      },
    });

    const resultStream = await chat.sendMessageStream({
      message: lastMsg.parts[0].text
    });

    let fullText = "";
    for await (const chunk of resultStream) {
      const c = chunk as GenerateContentResponse;
      const text = c.text;
      if (text) {
        fullText += text;
        onChunk(text);
      }
    }
    return fullText;

  } catch (error) {
    console.error("Error generating content:", error);
    throw error;
  }
};
