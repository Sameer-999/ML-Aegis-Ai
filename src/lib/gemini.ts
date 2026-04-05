import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getTradingAdvice = async (marketData: any, history: any) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        Analyze the following market data and trade history to suggest the next move.
        Market Data (last 10 candles): ${JSON.stringify(marketData)}
        Trade History: ${JSON.stringify(history)}
        
        Provide a JSON response with:
        - action: "BUY", "SELL", or "HOLD"
        - confidence: 0-1
        - reason: Short explanation
        - stopLoss: suggested price
        - takeProfit: suggested price
      `,
      config: {
        responseMimeType: "application/json",
      }
    });
    
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { action: "HOLD", confidence: 0, reason: "API Error" };
  }
};
