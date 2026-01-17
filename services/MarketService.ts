import { Opportunity, MarketRegion, WatchlistItem, ListingDraft } from '../types';
import * as GeminiService from './geminiService';

// This Generic Service allows us to swap Gemini for Real APIs (eBay/Amazon) later
// without breaking the rest of the application.

export const MarketService = {
    scan: async (category: string, region: MarketRegion): Promise<Opportunity[]> => {
        // Future: deciding provider based on config (PRO vs FREE, or Feature Flag)
        return await GeminiService.scanMarket(category, region);
    },

    analyze: async (item: Opportunity): Promise<string> => {
        return await GeminiService.analyzeOpportunity(item);
    },

    getPriceCheck: async (items: WatchlistItem[]): Promise<WatchlistItem[]> => {
        return await GeminiService.checkWatchlistPrices(items);
    },

    generateListing: async (item: Opportunity): Promise<ListingDraft | null> => {
        return await GeminiService.generateListingContent(item);
    },

    getShippingAdvice: async (order: { customerName: string, address: string, product: string }, region: MarketRegion) => {
        return await GeminiService.generateShippingLabelAdvice(order, region);
    },

    checkHealth: async () => {
        return await GeminiService.testSystemHealth();
    }
};
