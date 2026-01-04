import { GoogleGenAI, Type } from "@google/genai";
import { ResistorAnalysis, SearchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Converts a File object to a Base64 string.
 */
const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url part (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(",")[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Analyzes a resistor image using Gemini 3 Pro Vision.
 */
export const analyzeResistorImage = async (file: File): Promise<ResistorAnalysis> => {
  const base64Data = await fileToGenerativePart(file);

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: file.type,
            data: base64Data
          }
        },
        {
          text: `You are an expert electronics technician. Analyze this image of a resistor.
          Identify the color bands, calculate the resistance value, and determine the tolerance.
          
          If the image is unclear or not a resistor, indicate low confidence.
          Return the color names of the bands in order (e.g., "Red", "Violet", "Orange", "Gold").
          Calculate the value based on standard color codes (4-band, 5-band, or 6-band).
          
          Provide the output in JSON format.`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bands: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "The list of detected band colors found on the resistor body."
          },
          resistanceValue: {
            type: Type.STRING,
            description: "The calculated resistance value with units (e.g., 4.7kΩ, 100Ω)."
          },
          tolerance: {
            type: Type.STRING,
            description: "The tolerance value (e.g., ±5%, ±1%)."
          },
          explanation: {
            type: Type.STRING,
            description: "A brief explanation of how the value was calculated from the bands."
          },
          confidence: {
            type: Type.STRING,
            enum: ["High", "Medium", "Low"],
            description: "Confidence level of the reading."
          }
        },
        required: ["bands", "resistanceValue", "tolerance", "explanation", "confidence"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from Gemini.");
  }

  try {
    const data = JSON.parse(text);
    // Map string colors to our simplified list for UI if needed, or pass through.
    return {
      ...data,
      colors: data.bands.map((b: string) => b.toLowerCase())
    };
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to parse analysis results.");
  }
};

/**
 * Searches for additional resistor information using Gemini 3 Flash and Google Search.
 */
export const searchResistorInfo = async (resistanceValue: string): Promise<SearchResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Find detailed information about a ${resistanceValue} resistor. 
    Include standard applications, common power ratings available, and typical pricing or availability.
    Keep the response concise and practical for an electronics hobbyist.`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  const text = response.text || "No details found.";
  
  // Extract grounding metadata if available
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources = chunks
    .filter((chunk: any) => chunk.web?.uri && chunk.web?.title)
    .map((chunk: any) => ({
      uri: chunk.web.uri,
      title: chunk.web.title
    }));

  // Deduplicate sources by URI
  const uniqueSources = Array.from(new Map(sources.map((item: any) => [item.uri, item])).values()) as any[];

  return {
    text,
    sources: uniqueSources
  };
};
