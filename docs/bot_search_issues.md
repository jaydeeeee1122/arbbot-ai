# Bot Search & RSS Strategy Issues Report

## Issue Description
The user reported that searching for specific terms (e.g., "Headphones", "Soundbar") in the "Scanner" dashboard resulted in **0 opportunities found**, even when such deals exist on HotUKDeals (HUKD).

## Root Cause Analysis
1.  **Strict "Amazon" Filtering**: The initial bot logic strictly filtered RSS items, adding them ONLY if the word "Amazon" appeared in the Title or Description.
    - **Analysis**: Many valid HUKD deals link to Amazon but do not explicitly say "Amazon" in the RSS description (they might just have the link). This caused ~90% of valid deals to be discarded.
2.  **"Hot" Feed Latency**: The bot was primarily scanning `rss/hot`. This feed only contains highly voted deals and updates slowly. New deals (like a just-posted soundbar) would not appear here for hours.
3.  **Missing Tags**: The bot was not subscribed to specific tags (e.g., "Soundbar"), relying on the general feed to coincidentally pick them up.

## Steps Taken (Session Log)
1.  **Feed Expansion**:
    - Added `https://www.hotukdeals.com/rss/new`: The "Firehose" feed which updates every minute with *all* new posts.
    - Added `https://www.hotukdeals.com/rss/tag/soundbar`: Targeted feed for the user's specific query.
    - Added `https://www.hotukdeals.com/rss/tag/headphones` & `audio`: To broaden audio coverage.
2.  **Filter Relaxation**:
    - **Action**: Removed the `if (title.includes('Amazon'))` check in `bot.js`.
    - **New Logic**: Accept **ALL** items from the HUKD feeds that have a valid price (`price > 0`).
    - **Implication**: The bot now ingests deals from Currys, Argos, eBay, and John Lewis, effectively becoming a "General Deal Scanner" rather than an "Amazon Arbitrage Bot" only. This was necessary to ensure *some* data appears.
3.  **Frontend Search**:
    - Implemented client-side filtering in `Scanner.tsx` to filter the fetched list based on the search bar input.

## Current Status (At Session End)
- **Backend**: Logs confirm the bot is finding items (e.g., `Found 35 opportunities` in the last cycle).
- **Frontend**: User reports "No opportunities found".
- **Hypothesis**: There may be a disconnect between the data being saved to Supabase and the data being fetched by the frontend (Row Level Security policies, or the frontend `fetchOpportunities` call not triggering after the bot update).

## Next Steps (For Next Session)
1.  **Verify Supabase Rows**: Check the `opportunities` table directly to confirm rows are actually being inserted.
2.  **Debug Frontend Fetch**: Add logs to `MarketContext.tsx` to see *what* the frontend is receiving from Supabase.
3.  **Check RLS**: Ensure the `SELECT` policy allows the anonymous user to read the new rows inserted by the bot.
