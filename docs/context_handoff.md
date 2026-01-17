# Context Handoff - ArbBot AI

**Date:** 2026-01-17
**Last Action:** Expanded Bot RSS Feeds & Relaxed Filters

## 🛑 Critical Issue (Blocker)
- **Symptom**: The User's Dashboard (`Scanner.tsx`) shows "No opportunities found" for search terms like "Soundbar", even though the Backend (`bot.js`) logs confirm it found 35+ items from the new RSS feeds.
- **Suspected Cause**:
    1.  **RLS Policies**: The `opportunities` table might not have a `SELECT` policy allowing the anonymous (frontend) user to see rows inserted by the service_role (bot).
    2.  **Frontend Sync**: The `fetchOpportunities` call in `MarketContext.tsx` might not be triggering at the right time (e.g. only on mount, not polling).

## 📂 Key Files to Check
1.  **`scripts/bot.js`**:
    - **Status**: ✅ Working.
    - **Logic**: Cycles through 5 HUKD feeds (New, Hot, Soundbar, Audio, Headphones).
    - **Recent Change**: Removed strict "Amazon" title filter. Now accepts *all* items with `price > 0`.
2.  **`components/Scanner.tsx`**:
    - **Status**: ⚠️ Verification Pending.
    - **Logic**: Client-side filtering of the `opportunities` array.
    - **Recent Change**: Fixed syntax error in filter logic.
3.  **`context/MarketContext.tsx`**:
    - **Status**: ⚠️ Likely Culprit.
    - **Logic**: Fetches data from Supabase.
    - **Check**: Add `console.log` to `fetchOpportunities` to see exactly what rows Supabase returns.

## 🚀 Next Session Goal
**Fix the "Invisible Data" Bug.**
1.  Run `node scripts/bot.js` -> Confirm "Saved: X".
2.  Open Dashboard -> If empty, open Console.
3.  If Console shows empty array, **Check Supabase RLS**.
4.  Apply `create policy "Enable read access for all users" on "public"."opportunities" for select using (true);`.

## 📝 Documentation Created
- `docs/bot_search_issues.md`: Detailed breakdown of the RSS strategy evolution and search debugging.
- `docs/project_history.md`: Narrative of our session interactions.
