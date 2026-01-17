# Project Interaction History & Origins

**Generated:** 2026-01-17
**Project:** ArbBot AI (Arbitrage Automation)

## 📖 Origin Story
The project began with a goal to create an "Arbitrage Bot" that could scan markets and find profitable flips (e.g., Buy Low on eBay, Sell High on Amazon).
Initially, the bot was conceptualized to use AI (Pollinations/OpenAI) to "predict" or "generate" potential deals because real API access to eBay/Amazon is difficult/expensive.

## 🤝 Interaction Timeline

### Phase 1: The "Fake Data" Crisis
- **User Issue**: The user noticed the bot was generating "hallucinated" deals (e.g., "Solar Charger £15 -> Sell £40") that didn't exist.
- **Root Cause**: The bot was using a fallback mechanism (`fetchOpportunitiesFromPollinations`) which generated mock AI strings when it couldn't find real data.
- **Action**: We completely **disabled** the AI fallback in `bot.js` and removed hardcoded mock data from the frontend `MarketContext.tsx`.

### Phase 2: Integration of Real Data (HotUKDeals)
- **Pivot**: To provide *real* value, we pivoted to scraping the **HotUKDeals (HUKD) RSS Feed**.
- **Implementation**: We wrote regex parsers in `bot.js` to extract Title, Price, and Image from the HUKD RSS XML.
- **Success**: The bot successfully started scraping real deals (e.g., "Russell Hobbs Microwave").

### Phase 3: The "Headphones" Search Blocker
- **User Issue**: The user wanted to find "Headphones", but the Search returned nothing.
- **Investigation**:
    1.  The bot was only scanning the "Hot" feed (Top ~20 items), which happened to have no headphones at that moment.
    2.  The bot had a strict filter: `if (!title.includes('Amazon')) discard`. This blocked valid headphone deals from other retailers (Currys, Argos).
- **Resolution**:
    1.  **Feed Expansion**: We upgraded the bot to scan `rss/tag/headphones`, `rss/tag/soundbar`, and `rss/new` (Firehose).
    2.  **Filter Removal**: We removed the "Amazon Only" restriction. The bot now accepts **ANY** profitable deal from HUKD.

### Phase 4: Current Standoff (The "Invisible Data" Bug)
- **Current State**: The backend logic is fixed and verified (finding 35+ items/cycle).
- **Remaining Issue**: The Frontend Dashboard (`localhost:3000`) is showing "No opportunities found" despite the database being full.
- **Handover**: The next session will focus entirely on connecting the Frontend to the populated Database (debugging RLS/Fetch).

## 🧠 Key Learnings
- **Strict Filters Kill Data**: Being too specific ("Must say Amazon") in an RSS scraper often leads to zero results because RSS descriptions are inconsistent.
- **User Intent**: The user expects the "Search Bar" to trigger a *new scan* for that item dive, whereas our architecture separates "Bot Scanning" (Background) from "Dashboard Searching" (Filtering existing DB). We bridged this by adding specific RSS Tags to the bot's routine.
