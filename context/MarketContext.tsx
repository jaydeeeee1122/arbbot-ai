import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Opportunity, ShippingOrder, WatchlistItem, MarketRegion, ItemStatus, MarketPlatform, ListingDraft } from '../types';
import { MarketService } from '../services/MarketService';
import { useAuth } from './AuthContext';
import { CONFIG } from '../config';
import { supabase } from '../lib/supabase';
import { useEffect } from 'react';

interface MarketContextType {
    // State
    opportunities: Opportunity[];
    orders: ShippingOrder[];
    watchlist: WatchlistItem[];
    selectedRegion: MarketRegion;
    isScanning: boolean;
    scanCategory: string;
    isCheckingPrices: boolean;
    healthStatus: { status: string, latency: number, message: string } | null;
    isTestingHealth: boolean;

    // Setters
    setSelectedRegion: (region: MarketRegion) => void;
    setScanCategory: (category: string) => void;

    // Actions
    scanForOpportunities: () => Promise<void>;
    analyzeItem: (item: Opportunity) => Promise<void>;
    buyItem: (item: Opportunity) => void; // "Buy Now"
    autoBuyItem: (watchItem: WatchlistItem) => void; // From Watchlist
    listDraftItem: (item: Opportunity) => Promise<ListingDraft | null>;
    publishListing: (item: Opportunity, draft: ListingDraft) => void;
    simulateSale: (item: Opportunity) => void;
    generateLabel: (orderId: string) => Promise<void>;
    addToWatchlist: (name: string, price: number) => void;
    refreshWatchlist: () => Promise<void>;
    runDiagnostics: () => Promise<void>;
}

const MarketContext = createContext<MarketContextType | undefined>(undefined);

export const MarketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { incrementScanCount, user } = useAuth();

    // --- State ---
    const [selectedRegion, setSelectedRegion] = useState<MarketRegion>('US');
    const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
    const [orders, setOrders] = useState<ShippingOrder[]>([]);
    const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);

    // ... watchlist state ...

    // --- Supabase Realtime Sync ---

    // Defined at component scope for reuse
    const fetchOpportunities = async () => {
        const { data, error } = await supabase
            .from('opportunities')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(50);

        if (data) {
            const mappedOps = data
                .filter((op: any) => {
                    // STRICT FILTER: Only show items from HotUKDeals (Real RSS)
                    if (op.source_platform !== 'HotUKDeals') return false;

                    return true;
                })
                .map((op: any): Opportunity => ({
                    id: op.id,
                    sku: op.sku,
                    name: op.name,
                    description: op.description,
                    category: op.category,
                    sourcePlatform: op.source_platform as MarketPlatform,
                    targetPlatform: op.target_platform as MarketPlatform,
                    buyPrice: op.buy_price,
                    sellPrice: op.sell_price,
                    estimatedProfit: op.estimated_profit,
                    confidenceScore: op.confidence_score,
                    imageUrl: op.image_url,
                    analysis: op.analysis,
                    region: op.region as MarketRegion,
                    currency: op.currency,
                    aggregatorData: op.aggregator_data,
                    status: op.status as ItemStatus,
                    foundAt: op.created_at
                }));
            setOpportunities(mappedOps);
        }
    };

    useEffect(() => {
        // 1. Initial Fetch
        fetchOpportunities();

        // 2. Realtime Subscription
        const channel = supabase
            .channel('public:opportunities')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'opportunities' },
                (payload) => {
                    const op = payload.new;
                    const newOp: Opportunity = {
                        id: op.id,
                        sku: op.sku,
                        name: op.name,
                        description: op.description,
                        category: op.category,
                        sourcePlatform: op.source_platform as MarketPlatform,
                        targetPlatform: op.target_platform as MarketPlatform,
                        buyPrice: op.buy_price,
                        sellPrice: op.sell_price,
                        estimatedProfit: op.estimated_profit,
                        confidenceScore: op.confidence_score,
                        imageUrl: op.image_url,
                        analysis: op.analysis,
                        region: op.region as MarketRegion,
                        currency: op.currency,
                        aggregatorData: op.aggregator_data,
                        status: op.status as ItemStatus,
                        foundAt: op.created_at
                    };
                    setOpportunities(prev => [newOp, ...prev]);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const [isScanning, setIsScanning] = useState(false);
    const [scanCategory, setScanCategory] = useState('Electronics');

    const [isCheckingPrices, setIsCheckingPrices] = useState(false);
    const [healthStatus, setHealthStatus] = useState<{ status: string, latency: number, message: string } | null>(null);
    const [isTestingHealth, setIsTestingHealth] = useState(false);

    // --- Actions ---

    const scanForOpportunities = async () => {
        // Feature Gate: Check if user has scans left
        const allowed = incrementScanCount();
        if (!allowed && user?.tier === CONFIG.TIERS.FREE) {
            alert("Free Limit Reached! Upgrade to PRO for unlimited scanning.");
            return;
        }

        setIsScanning(true);
        try {
            // Real Logic: The Bot is already running in the background.
            // This button now acts as a manual "Refresh" to get the latest deals.
            await fetchOpportunities();
        } catch (error) {
            console.error("Scan failed", error);
        } finally {
            setIsScanning(false);
        }
    };

    const analyzeItem = async (item: Opportunity) => {
        // Optimistic update
        setOpportunities(prev => prev.map(o => o.id === item.id ? { ...o, status: ItemStatus.ANALYZING } : o));

        const analysis = await MarketService.analyze(item);

        setOpportunities(prev => prev.map(o =>
            o.id === item.id
                ? { ...o, analysis, status: ItemStatus.ANALYZING }
                : o
        ));
    };

    const buyItem = (item: Opportunity) => {
        const newOpp: Opportunity = {
            ...item,
            id: `BUY-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
            foundAt: new Date().toISOString(),
            status: ItemStatus.FOUND // Resets to FOUND in inventory? In App.tsx it was FOUND. 
            // Logic check: When Bought, it should probably be 'FOUND' (in inventory) or 'READY_TO_LIST'.
            // Keeping App.tsx behavior: ItemStatus.FOUND
        };
        setOpportunities(prev => [newOpp, ...prev]);
    };

    const autoBuyItem = (watchItem: WatchlistItem) => {
        // Feature Gate: Auto Buy is PRO only
        if (user?.tier !== CONFIG.TIERS.PRO) {
            alert("Auto-Buy is a PRO feature.");
            return;
        }

        const newOpp: Opportunity = {
            id: watchItem.id,
            name: watchItem.productName,
            sku: `SKU-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
            sourcePlatform: watchItem.platform,
            targetPlatform: MarketPlatform.AMAZON,
            buyPrice: watchItem.currentPrice,
            sellPrice: watchItem.currentPrice * 1.4,
            estimatedProfit: (watchItem.currentPrice * 1.4) - watchItem.currentPrice,
            confidenceScore: 95,
            imageUrl: `https://picsum.photos/200/200?random=${Math.floor(Math.random() * 1000)}`,
            category: 'Monitored',
            status: ItemStatus.FOUND,
            foundAt: new Date().toISOString(),
            region: watchItem.region,
            currency: watchItem.currency
        };

        setOpportunities(prev => [newOpp, ...prev]);
        setWatchlist(prev => prev.map(i => i.id === watchItem.id ? { ...i, status: 'PURCHASED' } : i));
    };

    const listDraftItem = async (item: Opportunity) => {
        return await MarketService.generateListing(item);
    };

    const publishListing = (item: Opportunity, draft: ListingDraft) => {
        setOpportunities(prev => prev.map(o =>
            o.id === item.id
                ? { ...o, status: ItemStatus.LISTED, sellPrice: draft.price, description: draft.description }
                : o
        ));
    };

    const simulateSale = (item: Opportunity) => {
        setOpportunities(prev => prev.map(o =>
            o.id === item.id ? { ...o, status: ItemStatus.SOLD } : o
        ));

        const mockOrder: ShippingOrder = {
            id: `ORD-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
            opportunityId: item.id,
            customerName: "Jane Doe",
            customerAddress: "123 Market St, City",
            shippingCost: 12.50,
            status: 'PENDING'
        };
        setOrders(prev => [mockOrder, ...prev]);
    };

    const generateLabel = async (orderId: string) => {
        const order = orders.find(o => o.id === orderId);
        const opp = opportunities.find(o => o.id === order?.opportunityId);
        if (!order || !opp) return;

        await MarketService.getShippingAdvice({
            customerName: order.customerName,
            address: order.customerAddress,
            product: opp.name
        }, opp.region);

        const trackingNumber = `1Z${Math.random().toString(36).substr(2, 8).toUpperCase()}04${Math.floor(Math.random() * 9999)}`;

        setOrders(prev => prev.map(o =>
            o.id === orderId
                ? { ...o, status: 'IN_TRANSIT', trackingNumber, carrier: 'UPS Ground' }
                : o
        ));
    };

    const addToWatchlist = (name: string, price: number) => {
        setWatchlist(prev => [...prev, {
            id: Math.random().toString(36).substring(7),
            productName: name,
            targetPrice: price,
            currentPrice: price * 1.1,
            lastChecked: new Date().toISOString(),
            status: 'WATCHING',
            platform: MarketPlatform.EBAY,
            region: selectedRegion,
            currency: selectedRegion === 'UK' ? '£' : selectedRegion === 'DE' ? '€' : '$'
        }]);
    };

    const refreshWatchlist = async () => {
        setIsCheckingPrices(true);
        const updatedList = await MarketService.getPriceCheck(watchlist);
        setWatchlist(updatedList);
        setIsCheckingPrices(false);
    };

    const runDiagnostics = async () => {
        setIsTestingHealth(true);
        const result = await MarketService.checkHealth();
        setHealthStatus(result);
        setIsTestingHealth(false);
    };

    return (
        <MarketContext.Provider value={{
            opportunities,
            orders,
            watchlist,
            selectedRegion,
            isScanning,
            scanCategory,
            isCheckingPrices,
            healthStatus,
            isTestingHealth,
            setSelectedRegion,
            setScanCategory,
            scanForOpportunities,
            analyzeItem,
            buyItem,
            autoBuyItem,
            listDraftItem,
            publishListing,
            simulateSale,
            generateLabel,
            addToWatchlist,
            refreshWatchlist,
            runDiagnostics
        }}>
            {children}
        </MarketContext.Provider>
    );
};

export const useMarket = () => {
    const context = useContext(MarketContext);
    if (context === undefined) {
        throw new Error('useMarket must be used within a MarketProvider');
    }
    return context;
};
