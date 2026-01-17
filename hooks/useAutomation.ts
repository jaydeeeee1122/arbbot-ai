import { useEffect, useRef } from 'react';
import { useMarket } from '../context/MarketContext';
import { useAuth } from '../context/AuthContext';
import { CONFIG } from '../config';

export const useAutomation = () => {
    const { scanForOpportunities, isScanning, refreshWatchlist, selectedRegion, scanCategory } = useMarket();
    const { user } = useAuth();

    // Configurable interval (e.g., every 10 minutes for PRO, 1 hour for FREE)
    // For Demo: 30 seconds
    const SCAN_INTERVAL = user?.tier === CONFIG.TIERS.PRO ? 30000 : 3600000;

    // We use a ref to track if automation is active to avoid closure staleness if we were using a simple interval, 
    // but here we just rely on useEffect cleanup.

    useEffect(() => {
        if (!user) return;

        let intervalId: NodeJS.Timeout;

        const runBotLoop = async () => {
            console.log(`[BOT] Running Automation Loop for ${user.tier} user...`);

            // 1. Scan Market
            if (!isScanning) {
                await scanForOpportunities();
            }

            // 2. Check Watchlist Prices
            await refreshWatchlist();

            // 3. Auto-Buy (handled within refreshWatchlist/Context logic if status becomes ALERT)
        };

        // Start Loop
        // Note: In a real browser app, background tabs might throttle this. 
        // We need a Service Worker or Backend for true 24/7. 
        // This is Client-Side Automation for the active session.
        intervalId = setInterval(runBotLoop, SCAN_INTERVAL);

        return () => clearInterval(intervalId);
    }, [user, isScanning, scanForOpportunities, refreshWatchlist, SCAN_INTERVAL]);

    return {
        isActive: !!user,
        interval: SCAN_INTERVAL
    };
};
