# Recommended Technology Stack: arbbot-ai SaaS

To evolve from a local prototype to a subscription-based, automated profit generator, the following stack is recommended. This setup ensures 24/7 reliability (for automation), secure payments, and scalability.

## Core Application
- **Frontend**: `React 19` + `Vite` (Existing - Maintain high speed).
- **Language**: `TypeScript` (Existing - Critical for financial accuracy).
- **Styling**: `Tailwind CSS` (Recommended for rapid UI changes if refactoring) or continue with CSS Modules.

## Backend & Automation (The Engine)
*Critically, client-side React cannot run automation 24/7 if the tab is closed. We need a backend.*

- **Backend Logic**: `Supabase Edge Functions` (Deno/Node) OR a dedicated `Node.js` worker on `Railway`/`DigitalOcean`.
    - *Why*: Allows the "Scanning Loop" to run continuously on a server, even when the user is offline.
- **Database**: `Supabase` (PostgreSQL).
    - *Why*: Stores user configs, active subscriptions, inventory history, and "found" opportunities.
- **Queue System**: `Redis` (via Upstash) or Supabase built-in PgQueues.
    - *Why*: Manages the thousands of scan jobs required to find that £100/day profit without crashing the server.

## Authentication & Monetization
- **Auth**: `Supabase Auth` (or `Clerk`).
    - *Handling*: Email/Password, Social Login. Stores `tier` (Free/Pro) in user metadata.
- **Payments**: `Stripe`.
    - *Integration*: Stripe Checkout for handling subscriptions.
    - *Webhooks*: Listens for `customer.subscription.created` to auto-upgrade users to "Pro".

## Data & Intelligence (Real World)
*Replacing the "Simulation" with Reality.*

- **Market Data**:
    - **eBay**: `eBay Browse API` (Official, Free tier available).
    - **Amazon**: `Selling Partner API (SP-API)` (Hard to get access) OR **`Rainforest API` / `Bright Data`** (Easier 3rd party scrapers).
- **AI Engine**: `Google Gemini 1.5 Flash`.
    - *Role*: Analyzes the raw JSON data from APIs to predict "Profit Velocity" and "Risk".
    - *Cost*: Extremely low latency and cost per token.

## Infrastructure
- **Hosting (Frontend)**: `Vercel` or `Netlify`.
- **Hosting (Backend/Cron)**: `Supabase` (for DB/Functions) + `GitHub Actions` (for scheduled cron triggers).

## Cost Estimate (Monthly)
- **Stripe**: % per transaction.
- **Supabase**: Free tier (generous) -> $25/mo Pro.
- **Market Data APIs**: ~$30-100/mo (The main operational cost).
- **Net Profit Target**: The app needs to find >£200/mo in deals just to cover costs, before the user earns their £100/day.
