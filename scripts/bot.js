import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing environment variables. Check .env file.");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

console.log("🤖 ArbBot Backend Service Starting (Hybrid Mode: RSS + AI)...");
console.log(`🌍 Connected to Supabase: ${supabaseUrl}`);

async function fetchDealsFromRSS(url, region) {
    const items = [];
    try {
        console.log(`📡 Fetching Real Market Data from ${url}...`);
        const rssResponse = await fetch(url);
        if (rssResponse.ok) {
            const rssText = await rssResponse.text();

            // Simple regex parser for RSS items
            const itemRegex = /<item>([\s\S]*?)<\/item>/g;
            let match;

            while ((match = itemRegex.exec(rssText)) !== null) {
                const itemContent = match[1];
                const titleMatch = /<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/.exec(itemContent);
                const linkMatch = /<link>(.*?)<\/link>/.exec(itemContent);
                const descMatch = /<description>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/description>/.exec(itemContent);

                if (titleMatch && linkMatch) {
                    const title = titleMatch[1];
                    const link = linkMatch[1];
                    // Strip HTML from description
                    const rawDesc = descMatch ? descMatch[1] : '';
                    const description = rawDesc.replace(/<[^>]*>/g, '').substring(0, 200).trim();

                    // Price Extraction Logic
                    let price = 0;
                    const priceMatch = title.match(/[£$€](\d+(?:\.\d{1,2})?)/);
                    if (priceMatch) {
                        price = parseFloat(priceMatch[1]);
                    }

                    // Image Extraction Logic
                    // HUKD often puts image in <description><img src="..." ...
                    let imageUrl = `https://placehold.co/200x200?text=No+Image`; // Professional placeholder

                    // Try standard RSS media:content
                    const mediaMatch = itemContent.match(/<media:content[^>]*url=["'](.*?)["']/);
                    if (mediaMatch) {
                        imageUrl = mediaMatch[1];
                    } else {
                        // Try description src
                        const imgMatch = rawDesc.match(/src=["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp))["']/i);
                        if (imgMatch) {
                            imageUrl = imgMatch[1];
                        }
                    }

                    // RELAXED FILTER: Accept ALL Real Deals with a valid price (Not just Amazon)
                    // Arbitrage can be from Currys, Argos, eBay, etc.
                    if (price > 0) {
                        items.push({
                            title,
                            link,
                            description,
                            price,
                            imageUrl
                        });
                    }
                }
            }
        } else {
            console.log(`⚠️ RSS Fetch failed for ${url}: ${rssResponse.status}`);
        }
    } catch (e) {
        console.error(`RSS Fetch Error for ${url}:`, e);
    }
    return items;
}

// HUKD Feeds to Scan
const RSS_FEEDS = [
    { url: 'https://www.hotukdeals.com/rss/new', name: 'HUKD New (Firehose)' }, // Added Firehose for speed
    { url: 'https://www.hotukdeals.com/rss/hot', name: 'HUKD Hot Deals' },
    { url: 'https://www.hotukdeals.com/rss/tag/headphones', name: 'HUKD Headphones Tag' },
    { url: 'https://www.hotukdeals.com/rss/tag/audio', name: 'HUKD Audio Tag' },
    { url: 'https://www.hotukdeals.com/rss/tag/soundbar', name: 'HUKD Soundbar Tag' }
];

async function saveOpportunities(opportunities) {
    const validOps = opportunities.filter(op => op.estimatedProfit > 20);

    // Save to Supabase with De-duplication
    for (const op of validOps) {
        const { data: existing } = await supabase
            .from('opportunities')
            .select('id')
            .eq('name', op.name)
            .maybeSingle();

        if (existing) {
            console.log(`⚠️ Skipped Duplicate: ${op.name}`);
            continue;
        }

        const { error } = await supabase.from("opportunities").insert({
            sku: op.sku || `SKU-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
            name: op.name,
            description: op.description || "No description",
            category: op.category,
            source_platform: op.sourcePlatform,
            target_platform: op.targetPlatform,
            buy_price: op.buyPrice,
            sell_price: op.sellPrice,
            estimated_profit: op.estimatedProfit,
            confidence_score: op.confidenceScore || 80,
            image_url: op.imageUrl,
            analysis: op.analysis || "Pending Analysis",
            region: "UK",
            currency: "GBP",
            aggregator_data: op.aggregatorData, // Includes URL now!
            status: "FOUND",
        });

        if (error) {
            console.error("❌ Failed to save opportunity:", error.message);
        } else {
            console.log(`✅ Saved: ${op.name} (£${op.estimatedProfit} Profit)`);
        }
    }
}

async function runBotLoop() {
    console.log("🤖 ArbBot Backend Service Starting (Hybrid Mode: RSS Only)...");

    // Connect to Supabase
    console.log(`🌍 Connected to Supabase: ${supabaseUrl}`);

    while (true) {
        let totalFound = 0;

        for (const feed of RSS_FEEDS) {
            try {
                console.log(`🔍 Scanning Market (${feed.name})...`);
                // Use 'UK' region for HUKD feeds
                const opportunities = await fetchDealsFromRSS(feed.url, 'UK');

                if (opportunities.length > 0) {
                    await saveOpportunities(opportunities);
                    totalFound += opportunities.length;
                }

                // Be nice to the RSS server (2s pause between feeds)
                await new Promise(r => setTimeout(r, 2000));
            } catch (error) {
                console.error(`Error scanning ${feed.name}:`, error);
            }
        }

        console.log(`✨ Cycle Complete. Found ${totalFound} opportunities.`);
        console.log("😴 Sleeping for 60 seconds...");
        await new Promise(resolve => setTimeout(resolve, 60000));
    }
}

runBotLoop();
