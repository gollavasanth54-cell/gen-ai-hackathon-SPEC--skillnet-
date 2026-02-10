
import { GoogleGenAI, Type } from "@google/genai";
import { CodeReviewResult, SupportedLanguage } from "../types";

const API_KEY = process.env.API_KEY || '';

export const reviewCode = async (language: SupportedLanguage, code: string): Promise<CodeReviewResult> => {
  if (!API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Determine standard indentation based on language
  const indentSize = ['python', 'java', 'cpp', 'csharp', 'php'].includes(language) ? '4 spaces' : '2 spaces';

  const prompt = `You are an elite software architect and polyglot systems engineer. 
Analyze the provided ${language} code for logic, performance, and idiomatic correctness.

YOUR TASK:
1. Identify the most critical Issues (bugs or major smells). Keep them extremely short.
2. List 2-3 high-impact Optimizations. Max 1 sentence each.
3. Predict the exact terminal/console OUTPUT of the original code if it were executed in a standard environment. 
   - If the code has errors, describe the error output briefly.
   - If it produces visual/textual data, show it exactly as it would appear in a terminal.
4. Provide the FINAL OPTIMIZED CODE:
   - Must use standard ${language} indentation (${indentSize}).
   - Must include minimal inline comments explaining the "process" flow.
   - Must be complete, idiomatic, and ready-to-run.

Input Code:
${code}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          issues: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Concise critical issues."
          },
          optimizations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Concise optimization wins."
          },
          optimized_code: {
            type: Type.STRING,
            description: "Fully refactored and indented code block."
          },
          quality_score: {
            type: Type.NUMBER,
            description: "Score from 0.0 to 10.0."
          },
          output_prediction: {
            type: Type.STRING,
            description: "The realistic console output string of the code."
          }
        },
        required: ["issues", "optimizations", "optimized_code", "quality_score", "output_prediction"],
      },
    },
  });

  if (!response.text) {
    throw new Error("Failed to get a response from AI.");
  }

  try {
    return JSON.parse(response.text) as CodeReviewResult;
  } catch (e) {
    console.error("Failed to parse AI response:", response.text);
    throw new Error("AI returned invalid data format.");
  }
};
