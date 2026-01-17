export type MarketRegion = 'US' | 'UK' | 'DE' | 'CA';

export enum MarketPlatform {
  HOTUKDEALS = 'HotUKDeals',
  PRICERUNNER = 'PriceRunner',
  AMAZON = 'Amazon',
  EBAY = 'eBay',
  WALMART = 'Walmart',
  SHOPIFY = 'Shopify',
  ETSY = 'Etsy'
}

export enum ItemStatus {
  FOUND = 'FOUND',
  ANALYZING = 'ANALYZING',
  LISTED = 'LISTED',
  SOLD = 'SOLD',
  SHIPPED = 'SHIPPED'
}

export interface AggregatorData {
  source: string; // e.g., "Google Shopping", "PriceSpy", "Idealo"
  lowestPrice: number;
  averagePrice: number;
  lastUpdated: string;
  url?: string;
}

export interface Opportunity {
  id: string;
  name: string;
  sku: string;
  sourcePlatform: MarketPlatform;
  targetPlatform: MarketPlatform;
  buyPrice: number;
  sellPrice: number;
  estimatedProfit: number;
  confidenceScore: number; // 0-100
  imageUrl: string;
  category: string;
  description?: string;
  analysis?: string; // AI generated analysis
  aggregatorData?: AggregatorData; // Market intelligence
  status: ItemStatus;
  foundAt: string;
  region: MarketRegion;
  currency: string;
}

export interface ShippingOrder {
  id: string;
  opportunityId: string;
  customerName: string;
  customerAddress: string;
  trackingNumber?: string;
  carrier?: string;
  shippingCost: number;
  status: 'PENDING' | 'LABEL_GENERATED' | 'IN_TRANSIT' | 'DELIVERED';
}

export interface ChartDataPoint {
  name: string;
  profit: number;
  listings: number;
}

export interface WatchlistItem {
  id: string;
  productName: string;
  targetPrice: number;
  currentPrice: number;
  lastChecked: string;
  status: 'WATCHING' | 'ALERT' | 'PURCHASED';
  platform: MarketPlatform;
  region: MarketRegion;
  currency: string;
}

export interface ListingDraft {
  title: string;
  description: string;
  price: number;
  tags: string[];
  duration: string;
  shippingProfile: string;
  returnPolicy: string;
}
