import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { scanMarket } from '../services/geminiService.ts';
import { Opportunity } from '../types.ts';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const geminiKey = process.env.VITE_GEMINI_API_KEY;

if (!supabaseUrl || !supabaseKey || !geminiKey) {
    console.error("Missing environment variables. Check .env file.");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

console.log("🤖 ArbBot Backend Service Starting...");
console.log(`🌍 Connected to Supabase: ${supabaseUrl}`);

async function runBotLoop() {
    while (true) {
        try {
            console.log("🔍 Scanning Market (UK Region)...");

            // 1. Scan Market
            const opportunities = await scanMarket("Electronics", "UK");

            console.log(`✨ Found ${opportunities.length} opportunities.`);

            // 2. Filter High Value
            const validOps = opportunities.filter((op: Opportunity) => op.estimatedProfit > 20);

            // 3. Save to Database
            for (const op of validOps) {
                const { error } = await supabase.from("opportunities").insert({
                    sku: op.sku,
                    name: op.name,
                    description: op.description,
                    category: op.category,
                    source_platform: op.sourcePlatform,
                    target_platform: op.targetPlatform,
                    buy_price: op.buyPrice,
                    sell_price: op.sellPrice,
                    estimated_profit: op.estimatedProfit,
                    confidence_score: op.confidenceScore,
                    image_url: op.imageUrl,
                    analysis: op.analysis,
                    region: "UK",
                    currency: "GBP",
                    aggregator_data: op.aggregatorData,
                    status: "FOUND",
                });

                if (error) {
                    console.error("❌ Failed to save opportunity:", error.message);
                } else {
                    console.log(`✅ Saved: ${op.name} (£${op.estimatedProfit} Profit)`);
                }
            }

            console.log("😴 Sleeping for 60 seconds...");
            await new Promise((resolve) => setTimeout(resolve, 60000));
        } catch (err) {
            console.error("💥 Bot Error:", err);
            // Wait a bit before retrying to avoid loops
            await new Promise((resolve) => setTimeout(resolve, 10000));
        }
    }
}

// Start the bot
runBotLoop();
