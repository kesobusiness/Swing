import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const generateSmartReplies = async (messages: string[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on the following conversation history, suggest 3 short, natural-sounding smart replies:
      ${messages.join('\n')}
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Smart Replies Error:", error);
    return [];
  }
};

export const generateAutoCaption = async (imageUrl: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { text: "Generate a short, engaging social media caption for this image. Include 2-3 relevant hashtags." },
          { inlineData: { mimeType: "image/jpeg", data: imageUrl } } // Assuming base64 or URL handling
        ]
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Auto-Caption Error:", error);
    return "";
  }
};
