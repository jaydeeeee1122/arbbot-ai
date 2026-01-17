import { GoogleGenAI, Type } from "@google/genai";
import { Opportunity, MarketPlatform, ItemStatus, WatchlistItem, ListingDraft, MarketRegion } from "../types.ts";

const apiKey = process.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const modelName = 'gemini-3-flash-preview';

export const getCurrencySymbol = (region: MarketRegion): string => {
  switch (region) {
    case 'UK': return '£';
    case 'DE': return '€';
    case 'CA': return 'C$';
    case 'US':
    default: return '$';
  }
};

export const testSystemHealth = async (): Promise<{ status: 'ONLINE' | 'OFFLINE', latency: number, message: string }> => {
  if (!apiKey) return { status: 'OFFLINE', latency: 0, message: 'API Key missing in environment variables' };

  const start = Date.now();
  try {
    await ai.models.generateContent({
      model: modelName,
      contents: "Reply with 'pong'",
    });
    return { status: 'ONLINE', latency: Date.now() - start, message: 'All Systems Operational' };
  } catch (e: any) {
    console.error("Health Check Failed", e);
    return { status: 'OFFLINE', latency: 0, message: e.message || 'Connection to Gemini API Failed' };
  }
};

export const scanMarket = async (category: string, region: MarketRegion): Promise<Opportunity[]> => {
  if (!apiKey) {
    console.error("API Key missing");
    return [];
  }

  const currencySymbol = getCurrencySymbol(region);
  const regionName = region === 'UK' ? 'United Kingdom' : region === 'DE' ? 'Germany' : region === 'CA' ? 'Canada' : 'United States';

  const prompt = `
    Generate 5 hypothetical retail arbitrage opportunities in the "${category}" category for the ${regionName} (${region}) market.
    
    Scanning Parameters:
    - If Region is UK: Prioritize sourcing from ${MarketPlatform.HOTUKDEALS} or ${MarketPlatform.PRICERUNNER} or ${MarketPlatform.EBAY}.
    - If Region is other: Source from ${MarketPlatform.EBAY} or similar local sites.
    - Target Marketplace: Always ${MarketPlatform.AMAZON} (${region}).

    CRITICAL: 
    1. Do NOT suggest cross-border trades. Source and Target must be in ${regionName}.
    2. Prices must be in ${currencySymbol}.
    
    The items should look realistic with specific model names popular in ${regionName}.
    Ensure "buyPrice" is significantly lower than "sellPrice".
    "confidenceScore" should be between 60 and 99.

    Also generate "Aggregator Data" simulating a check on a major price comparison site.
    - If UK: Use "PriceRunner" or "HotUKDeals" as the source.
    - If other: Use "Google Shopping", "Idealo", etc.
    - 'lowestPrice' should be the lowest competitor price currently on the market.
    - 'averagePrice' should be the market average.
    
    Return a valid JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              sku: { type: Type.STRING },
              buyPrice: { type: Type.NUMBER },
              sellPrice: { type: Type.NUMBER },
              confidenceScore: { type: Type.NUMBER },
              description: { type: Type.STRING },
              aggregatorData: {
                type: Type.OBJECT,
                properties: {
                  source: { type: Type.STRING },
                  lowestPrice: { type: Type.NUMBER },
                  averagePrice: { type: Type.NUMBER }
                },
                required: ["source", "lowestPrice", "averagePrice"]
              }
            },
            required: ["name", "sku", "buyPrice", "sellPrice", "confidenceScore", "description", "aggregatorData"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");

    return data.map((item: any) => ({
      ...item,
      id: Math.random().toString(36).substring(7),
      sourcePlatform: MarketPlatform.EBAY,
      targetPlatform: MarketPlatform.AMAZON,
      estimatedProfit: item.sellPrice - item.buyPrice,
      imageUrl: `https://picsum.photos/200/200?random=${Math.floor(Math.random() * 1000)}`,
      category: category,
      status: ItemStatus.FOUND,
      foundAt: new Date().toISOString(),
      region: region,
      currency: currencySymbol,
      aggregatorData: item.aggregatorData ? {
        ...item.aggregatorData,
        lastUpdated: new Date().toISOString()
      } : undefined
    }));

  } catch (error) {
    console.error("Gemini Scan Error:", error);
    return [];
  }
};

export const analyzeOpportunity = async (item: Opportunity): Promise<string> => {
  if (!apiKey) return "API Key missing. Cannot analyze.";

  const prompt = `
      Analyze this arbitrage opportunity in the ${item.region} market:
      Product: ${item.name}
      Buy at: ${item.currency}${item.buyPrice} on ${item.sourcePlatform}
      Sell at: ${item.currency}${item.sellPrice} on ${item.targetPlatform}
      Market Data (${item.aggregatorData?.source}): Avg ${item.currency}${item.aggregatorData?.averagePrice}, Low ${item.currency}${item.aggregatorData?.lowestPrice}.
      
      Provide a concise 3-sentence risk assessment and market velocity prediction specific to the ${item.region} region.
      Be professional and analytical.
    `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });
    return response.text || "Analysis failed.";
  } catch (e) {
    console.error(e);
    return "Could not complete AI analysis.";
  }
};

export const generateShippingLabelAdvice = async (order: { customerName: string, address: string, product: string }, region: MarketRegion = 'US'): Promise<string> => {
  if (!apiKey) return "API Key missing.";

  const prompt = `
      Act as a logistics engine for the ${region} market. Generate a hypothetical shipping plan for:
      Item: ${order.product}
      To: ${order.customerName}, ${order.address}
      
      Recommend the best local carrier (e.g., USPS/UPS for US, Royal Mail for UK, DHL for DE) based on size/weight assumptions.
      Provide a brief reason.
    `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt
    });
    return response.text || "No advice generated.";
  } catch (e) {
    return "Error generating shipping advice.";
  }
}

export const generateListingContent = async (item: Opportunity): Promise<ListingDraft | null> => {
  if (!apiKey) return null;

  const prompt = `
    Create an optimized sales listing for the following item to be sold on ${item.targetPlatform} in the ${item.region} market.
    Item: ${item.name}
    Current Market Price: ${item.currency}${item.sellPrice}
    Aggregator Info: Market Avg is ${item.currency}${item.aggregatorData?.averagePrice}.
    
    1. Create a catchy, SEO-friendly Title.
    2. Write a persuasive description highlighting value (max 100 words). Use ${item.region} spelling/terminology if applicable.
    3. Suggest a strategic competitive selling price (slightly undercutting market if needed for velocity).
    4. Provide 5 relevant tags.
    5. Suggest a Listing Duration.
    6. Suggest a Shipping Profile. Choose from: 'Economy Shipping', 'Standard Shipping', 'Expedited Shipping', 'Overnight Shipping', 'International Economy', 'Local Pickup'. If none fit, suggest a descriptive custom name.
    7. Suggest a Return Policy compliant with ${item.region} standards.
    
    Return JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            price: { type: Type.NUMBER },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            duration: { type: Type.STRING },
            shippingProfile: { type: Type.STRING },
            returnPolicy: { type: Type.STRING }
          },
          required: ["title", "description", "price", "tags", "duration", "shippingProfile", "returnPolicy"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Listing Generation Error", e);
    return null;
  }
};

export const checkWatchlistPrices = async (items: WatchlistItem[]): Promise<WatchlistItem[]> => {
  if (!apiKey || items.length === 0) return items;

  // We will simulate a live check by asking Gemini to hallucinate current realistic market fluctuations
  const prompt = `
    Act as a real-time price tracker. For the following items, simulate their CURRENT live price on the market.
    Respect the region and currency of each item.
    
    Items: ${JSON.stringify(items.map(i => ({ name: i.productName, target: i.targetPrice, current: i.currentPrice, region: i.region })))}
    
    Return JSON array of objects with 'productName' and 'newPrice'.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              productName: { type: Type.STRING },
              newPrice: { type: Type.NUMBER }
            },
            required: ["productName", "newPrice"]
          }
        }
      }
    });

    const updates = JSON.parse(response.text || "[]");

    return items.map(item => {
      const update = updates.find((u: any) => u.productName === item.productName);
      const newPrice = update ? update.newPrice : item.currentPrice;

      let status: any = 'WATCHING';
      if (newPrice <= item.targetPrice) status = 'ALERT';
      if (item.status === 'PURCHASED') status = 'PURCHASED';

      return {
        ...item,
        currentPrice: newPrice,
        lastChecked: new Date().toISOString(),
        status
      };
    });

  } catch (e) {
    console.error("Watchlist Check Error", e);
    return items;
  }
};