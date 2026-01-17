# Project Overview: arbbot-ai

`arbbot-ai` is an AI-powered retail arbitrage platform designed to help users identify, analyze, and profit from price discrepancies between online marketplaces (e.g., buying from eBay and selling on Amazon). It leverages Google Gemini to simulate market scanning, generate product analysis, and create optimized listings.

## Technology Stack

- **Frontend**: React 19, TypeScript
- **Build Tool**: Vite
- **AI Integration**: Google GenAI SDK (`@google/genai`) - Model: `gemini-1.5-flash` or `gemini-2.0-flash-exp` (referenced as `gemini-3-flash-preview` in code)
- **UI Components**: Lucide React (Icons), Recharts (Data Visualization)
- **Styling**: CSS Modules / Standard CSS (implied by `index.css` usage in typical Vite apps, though Tailwind might be present but not explicitly confirmed in root).

## Core Functionalities

### 1. Market Scanner
- **Feature**: Scans marketplaces (eBay, Amazon, etc.) for arbitrage opportunities.
- **Mechanism**: specific prompts to Gemini to generate hypothetical opportunities with "Buy Price" significantly lower than "Sell Price".
- **Key Data**: Product Name, SKU, Confidence Score, Estimated Profit.

### 2. Opportunity Analysis
- **Feature**: Deep dive analysis of found items.
- **Mechanism**: AI evaluates the risk and market velocity for a specific region (US, UK, DE, CA).
- **Output**: Risk assessment and velocity prediction.

### 3. Listing Generator
- **Feature**: Auto-generates optimized sales listings for target platforms.
- **AI Output**: Catchy titles, SEO descriptions, competitive pricing strategies, tags, and shipping profiles.

### 4. Shipping Intelligence
- **Feature**: Recommends the best shipping carriers based on customer location and item details.
- **Support**: Regional logic (USPS/UPS for US, Royal Mail for UK, etc.).

### 5. Watchlist & Monitoring
- **Feature**: Tracks prices of specific items over time.
- **Mechanism**: Simulates real-time price fluctuations and alerts users when target prices are met.

## Key Files & Structure

- **`App.tsx`**: The main application controller. It manages the state for:
    - active view (Dashboard, Monitor, Scanner, Listings, Shipping, Settings)
    - user interactions (Scanning, Analyzing, Buying, Selling)
- **`services/geminiService.ts`**: Encapsulates all interactions with the Google Gemini API.
    - `scanMarket()`
    - `analyzeOpportunity()`
    - `generateListingContent()`
    - `generateShippingLabelAdvice()`
- **`types.ts`**: Defines the rigorous TypeScript interfaces for the domain:
    - `Opportunity`, `MarketPlatform`, `ItemStatus`, `ListingDraft`, `ShippingOrder`.
- **`components/`**:
    - `StatCard.tsx`: Reusable dashboard metric card.
    - `Layout.tsx`: Main application wrapper.

## Data Models

The application is built around the **`Opportunity`** interface, which tracks an item through its lifecycle:
1.  **FOUND**: Discovered by Scanner.
2.  **ANALYZING**: Undergoing AI risk assessment.
3.  **LISTED**: Published to a marketplace.
4.  **SOLD**: Transaction complete.
5.  **SHIPPED**: Fulfilled.
