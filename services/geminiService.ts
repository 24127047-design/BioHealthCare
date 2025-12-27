
import { GoogleGenAI, Type } from "@google/genai";
import { Vitals, DiseaseCategory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getDizzinessConfidenceScore = async (vitals: Vitals, category: DiseaseCategory) => {
  try {
    const prompt = `Analyze the following real-time biosensor data for a patient in the ${category} category and determine the probability of dizziness or a medical emergency. 
    Vitals: Heart Rate: ${vitals.heartRate}bpm, SpO2: ${vitals.spo2}%, Blood Pressure: ${vitals.bpSystolic}/${vitals.bpDiastolic}, Stability: ${vitals.stabilityScore}/100, ECG: ${vitals.ecgStatus}.
    Provide a confidence score (0-100) and a brief medical justification.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            confidenceScore: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
            riskLevel: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] }
          },
          required: ["confidenceScore", "reasoning", "riskLevel"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Insight Error:", error);
    // Fallback logic
    let score = 20;
    if (vitals.heartRate > 120 || vitals.heartRate < 50) score += 30;
    if (vitals.spo2 < 90) score += 40;
    if (vitals.stabilityScore < 40) score += 50;
    return {
      confidenceScore: Math.min(score, 100),
      reasoning: "Algorithm-based risk detected. AI analysis unavailable.",
      riskLevel: score > 70 ? "CRITICAL" : (score > 40 ? "MEDIUM" : "LOW")
    };
  }
};
