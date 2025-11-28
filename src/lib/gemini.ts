import { GoogleGenerativeAI } from "@google/generative-ai";

// Debug Log
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";
console.log("🔑 GEMINI KEY STATUS:", API_KEY ? "Loaded" : "MISSING");

const genAI = new GoogleGenerativeAI(API_KEY);

// CHANGE IS HERE: Use the older, stable vision model
export const model = genAI.getGenerativeModel({ model: "gemini-pro-vision" });

export async function identifyBottles(base64Image: string) {
  console.log("📤 Sending image to Gemini Pro Vision...");
  
  // Gemini Pro Vision is stricter about prompts. 
  // It works best with a simple array of [text, image].
  const prompt = `
    Look at this liquor bottle.
    Return a JSON object with this EXACT schema:
    { "bottles": [{ "name": "Brand Name + Type", "category": "Spirit" }] }
    Do not use Markdown.
  `;

  try {
    const result = await model.generateContent([
      prompt,
      { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
    ]);

    const responseText = result.response.text();
    console.log("📥 Response:", responseText);

    const cleanText = responseText.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return null;
  }
}