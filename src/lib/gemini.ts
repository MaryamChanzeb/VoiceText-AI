import { GoogleGenAI } from "@google/genai";

// Lazy initialization to avoid crashes if API key is missing during server startup
let genAIInstance: GoogleGenAI | null = null;

export function getGeminiInstance() {
  if (!genAIInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is missing. Please set it in the Secrets panel.");
    }
    genAIInstance = new GoogleGenAI({ apiKey });
  }
  return genAIInstance;
}

export const GEMINI_MODEL = "gemini-3-flash-preview";
