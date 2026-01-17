# Implementation Plan - Project Refactor

## Goal Description
Refactor `arbbot-ai` to address architectural weaknesses identified in the audit. The primary goals are to decompose the monolithic `App.tsx`, introduce proper state management via React Context, centralize configuration, and abstract the data fetching layer to allow for future real-world integration.

## User Review Required
> [!IMPORTANT]
> This refactor involves significant structural changes. `App.tsx` will be drastically reduced in size, and logic will move to `providers` and `hooks`.
> **SaaS Transformation**: To support a subscription model, we are introducing Authentication and Tiered Access. The "high-yield" automation features will be gated behind the subscription.

## Proposed Changes

### Phase 1: Foundation (Config, State, Auth)

#### [NEW] [config.ts](file:///c:/Users/noorj/Downloads/arbbot-ai/config.ts)
- centralized constants.
- **Tiers**: Define `TIERS = { FREE: 'free', PRO: 'pro' }`.
- **Limits**: `FREE_SCANS_PER_DAY = 5`, `PRO_SCANS_PER_DAY = Unlimited`.

#### [NEW] [AuthContext.tsx](file:///c:/Users/noorj/Downloads/arbbot-ai/context/AuthContext.tsx)
- Manage user session (mock data for now, ready for Supabase/Firebase).
- `user` object includes `{ subscriptionStatus: 'active', tier: 'pro' }`.

#### [NEW] [MarketContext.tsx](file:///c:/Users/noorj/Downloads/arbbot-ai/context/MarketContext.tsx)
- Create a `MarketProvider` to hold global state.
- **Subscription Check**: `scanMarket` will check `user.tier` before running. FREE users get slower/less profitable scans. PRO users get the "£100/day" logic.

### Phase 2: Component Decompostion
Break `App.tsx` into domain-specific components.

#### [NEW] [Dashboard.tsx](file:///c:/Users/noorj/Downloads/arbbot-ai/components/Dashboard.tsx)
- Move `renderDashboard` logic here.

#### [NEW] [Scanner.tsx](file:///c:/Users/noorj/Downloads/arbbot-ai/components/Scanner.tsx)
- Move `renderScanner` logic here.

#### [NEW] [Monitor.tsx](file:///c:/Users/noorj/Downloads/arbbot-ai/components/Monitor.tsx)
- Move `renderMonitor` logic here.

#### [NEW] [Listings.tsx](file:///c:/Users/noorj/Downloads/arbbot-ai/components/Listings.tsx)
- Move `renderListings` logic here.

#### [MODIFY] [App.tsx](file:///c:/Users/noorj/Downloads/arbbot-ai/App.tsx)
- Remove all "renderX" methods.
- Wrap content in `MarketProvider`.
- Render only the `Layout` and the active component based on state.

### Phase 3: Service Abstraction & Automation Prep

#### [MODIFY] [geminiService.ts](file:///c:/Users/noorj/Downloads/arbbot-ai/services/geminiService.ts)
- Rename or wrap in a generic `MarketService` interface.
- **Profit Calculation**: Enhance `scanMarket` to strictly filter for `estimatedProfit >= config.MIN_NET_PROFIT`.

#### [NEW] [hooks/useAutomation.ts](file:///c:/Users/noorj/Downloads/arbbot-ai/hooks/useAutomation.ts)
- A custom hook to manage the "Game Loop" of the bot.
- **Gating**: If `!isSubscribed`, the loop does not run.

### Phase 4: Subscription & Payments

#### [NEW] [components/SubscriptionPage.tsx](file:///c:/Users/noorj/Downloads/arbbot-ai/components/SubscriptionPage.tsx)
- Pricing tables (Free vs Pro).
- "Unlock £100+/day earnings" CTA.

#### [NEW] [components/ProtectedRoute.tsx](file:///c:/Users/noorj/Downloads/arbbot-ai/components/ProtectedRoute.tsx)
- Wrapper for routes like `/monitor` or `/auto-buy` to enforce subscription.

## Verification Plan

### Manual Verification
1.  **Build Check**: Ensure `npm run dev` starts without errors.
2.  **scanMarket Flow**: specific test: Trigger a scan, ensure items appear in the Scanner view (verifies Context updates).
3.  **Navigation**: Switch between Dashboard, Monitor, and Scanner to ensure state persists.
4.  **Action Check**: "Buy" an item and verify it moves to Inventory/Listings.
