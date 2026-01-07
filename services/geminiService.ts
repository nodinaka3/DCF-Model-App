import { GoogleGenAI, Type } from "@google/genai";
import { FinancialInputs } from "../types";

// In a real app, this would be behind a backend proxy to protect the key.
// Here we rely on the process.env as per instructions.

export const fetchFinancialData = async (ticker: string): Promise<Partial<FinancialInputs>> => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY not found in environment variables.");
    return {};
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    Find the most recent available financial data for the public company with ticker symbol "${ticker}".
    I need the following specific figures to build a DCF model. 
    If you find the data, please extract the raw numbers.
    
    1. Revenue (TTM) in millions USD.
    2. Operating Income (EBIT) (TTM) in millions USD.
    3. Effective Tax Rate (as a percentage).
    4. Total Cash & Marketable Securities (MRQ) in millions USD.
    5. Total Debt (Short + Long Term) (MRQ) in millions USD.
    6. Shares Outstanding (MRQ) in millions.
    7. Current Stock Price in USD.

    If exact TTM is not available, use the latest Fiscal Year but prefer TTM.
    Return the response as a valid JSON object with keys: 
    revenue, ebit, taxRate, totalCash, totalDebt, sharesOutstanding, price.
    Do not include markdown formatting like \`\`\`json. Just the raw JSON string.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            revenue: { type: Type.NUMBER, description: "Revenue in millions" },
            ebit: { type: Type.NUMBER, description: "Operating Income in millions" },
            taxRate: { type: Type.NUMBER, description: "Tax Rate percentage (e.g. 21 for 21%)" },
            totalCash: { type: Type.NUMBER, description: "Cash and equivalents in millions" },
            totalDebt: { type: Type.NUMBER, description: "Total Debt in millions" },
            sharesOutstanding: { type: Type.NUMBER, description: "Shares in millions" },
            price: { type: Type.NUMBER, description: "Current stock price" },
          },
        },
      },
    });

    const text = response.text || "{}";
    // Clean up if the model accidentally adds markdown despite instructions
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(jsonStr);

    return {
      currentRevenue: data.revenue,
      currentEbit: data.ebit,
      taxRate: data.taxRate,
      totalCash: data.totalCash,
      totalDebt: data.totalDebt,
      sharesOutstanding: data.sharesOutstanding,
      currentPrice: data.price,
    };
  } catch (error) {
    console.error("Gemini fetch failed:", error);
    // Return empty to let user fill manually
    return {};
  }
};
