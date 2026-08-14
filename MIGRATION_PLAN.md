# PharmaTrack: vanilla JS → React/Vite/Tailwind + Supabase

Full migration, tracked here so it can proceed page by page across sessions
instead of one unreviewable dump.

## ✅ Done (this pass)

**Foundation**
- Vite + React 18 + Tailwind scaffold (`package.json`, `vite.config.js`, `tailwind.config.js`)
- `src/lib/supabaseClient.js` — replaces `config.js` + the `window.supabaseClient` global from `auth.js`, now via `.env.local` (see `.env.example`)
- `src/context/AuthContext.jsx` — replaces `auth.js`'s session/role logic (`window.APP_USER`, `window.isAdmin`) with a proper React context, role set constrained per Phase 1 (`admin` / `data_manager` / `viewer` / `auditor`)
- `src/lib/useReferenceData.js` — replaces `filters.js`'s hardcoded `EXCLUDED_LOCATIONS` / `EXCLUDED_GROUPS` arrays with a hook reading the Phase 2 tables (`excluded_storage_locations`, `excluded_material_groups`, `valuation_types`, `stock_types`), cached client-side per session same as before
- `src/components/Sidebar.jsx` / `Layout.jsx` — replaces the injected sidebar markup in `index.html`, same nav grouping (Inventory Ops / Quality & Risk / Analytics)
- `src/pages/LoginPage.jsx` — replaces the injected `#auth-overlay` landing/login page in `auth.js`
- Full React Router wiring in `App.jsx` — every old page has a route now (most as `ComingSoon` placeholders), auth-gated the same way the overlay used to gate the whole app

**Database**
- `supabase/migrations/0001-0004` — all four phases from `Supabase_Database_Plan.md`, as runnable SQL, including the RLS policies the plan calls for

**Flagship page**
- `src/pages/Dashboard.jsx` — fully migrated. This replaces `script.js`'s client-side Excel re-parse with a real query: latest `snapshot_date` → join `stock_balances` to `materials` → filter through the Phase 2 exclusion tables → aggregate. **This is the pattern every remaining page follows.**

## 🚧 Remaining pages (in suggested order)

Each maps 1:1 to an old file and follows the Dashboard.jsx pattern: query
`stock_balances`/`materials`/etc., filter via `useReferenceData()`, render
with Tailwind instead of hand-built DOM/innerHTML.

| Route | Old file(s) | Notes |
|---|---|---|
| `/upload` | `storage-sync.js` | File upload → parse XLSX client-side (keep `xlsx` package) → insert into `stock_balances` with a new `snapshot_date`, plus row into `app_files`. Needs `canUpload` gate. |
| `/pending-dispatch` | `pending-dispatch.js` (1329 lines) | Largest page. Has 5 sub-tabs (Top 10s, By Storage Location, By Branch, All Pending Items, Matrix) — migrate as one page with tab state, query `dispatch_records`. |
| `/transit` | `script.js` (transit section) | Verified/Unverified tabs + "phantom" transit detection logic — needs careful review of the phantom-detection rules before porting. |
| `/expiry` | `script.js` (expiry section) | Drilldown table + separate expired-items section. |
| `/qc` | `script.js` (QC section) | Items tab + Days-in-QC tab. |
| `/expiry-risk` | `expiry-risk.js` (667 lines) | 3-tab redistribution simulation (before/redistribution/after) — has real business logic worth unit-testing once ported. |
| `/stockout-risk` | `stockout-risk.js` (976 lines) | Uses AMC data (`amc_records`) — depends on AMC upload existing first. |
| `/branch` | `script.js` (branch section) | Drilldown page, was navigated to via `page-back-branch`. |
| `/concentration` | `script.js` (concentration section) | Similar drilldown pattern to branch. |
| `/national-table` | `national-table.js` (326 lines) | Also AMC-dependent; shows an info banner when AMC missing — port that empty state. |
| `/request-analysis` | `request-analysis.js` (1374 lines) | 4 tabs (Request vs Stock, Suggested Code Corrections, HO01 Stockout, HO01 Not Requested) — uses `material_code_mapping` table for the "canonical code" logic. |
| `who-responsible.js` (349 lines) | Not yet routed | Wasn't linked from a nav item in the audit — confirm where this surfaces before porting. |
| `/settings` | `settings-menu.js`, exclusion-rule editing from `filters.js` | Admin CRUD screens for the Phase 2 tables + role management for Phase 1. |
| — | `idle-logout.js` (96 lines) | Small — reimplement as a `useIdleLogout()` hook wired into `AuthContext`, not a page. |
| — | `shelf-life.js` (1050 lines) | Confirm which route/page this backs — largest unaccounted-for file, needs mapping before porting. |
| — | `alloc-script.js` (1099 lines), `mos.js` (579 lines) | Support `pharma-alloc.html`, a **second HTML entry point** not yet folded into this router — decide whether it becomes its own route or a separate app. |

## Not yet decided
- `pharma-alloc.html` is a second, separate page in the old app (own `<script>` chain: `mos.js`, `alloc-script.js`). Needs a decision: fold into this SPA as another route, or keep as a second Vite entry point.
- Charting: old app used Plotly via CDN `<script defer>`. Scaffold already includes `plotly.js-dist-min` + `react-plotly.js` as npm deps for when a page needs a chart.

## How to continue
Say which route to migrate next (or "next" for the top of the remaining
table) and it'll be built following the same pattern as `Dashboard.jsx`:
real Supabase query, Phase 2 filtering, Tailwind UI, wired into the route
that already exists in `App.jsx`.
