import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AIRank } from '../types';

export const generateGameRank = async (score: number, maxCombo: number): Promise<AIRank> => {
  if (!process.env.API_KEY) {
    return {
      title: "Offline Player",
      message: "Add an API Key to get a cool AI rank next time!"
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "A creative, fun, short title for the player based on their score (e.g., 'Candy King', 'Cosmic Fumbler')." },
        message: { type: Type.STRING, description: "A one-sentence witty or encouraging comment about their performance." }
      },
      required: ["title", "message"]
    };

    const prompt = `
      The player just finished a match-3 game.
      Score: ${score} points.
      Max Combo: ${maxCombo}.
      
      Scores under 1000 are low/beginner.
      Scores 1000-3000 are average.
      Scores 3000-5000 are great.
      Scores 5000+ are god-like.

      Generate a fun persona/rank for them.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 1.0, // High creativity
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AIRank;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      title: "Mystery Player",
      message: "The cosmic signals were jammed, but you played great!"
    };
  }
};
