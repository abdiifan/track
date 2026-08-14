# PharmaTrack (React/Vite/Tailwind rebuild)

Rebuild of the original `stockmultiple` vanilla-JS app, restructured around
the 4-phase Supabase schema in `Supabase_Database_Plan.md`. See
`MIGRATION_PLAN.md` for what's migrated so far and what's left.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL + anon key
```

Run the SQL migrations in `supabase/migrations/` in order (0001 → 0004)
against your Supabase project — either via the SQL editor or the Supabase
CLI (`supabase db push`).

```bash
npm run dev
```

## Structure

```
src/
  lib/supabaseClient.js       Supabase client (env-driven)
  lib/useReferenceData.js     Phase 2 config tables + exclusion-rule functions
  context/AuthContext.jsx     Session + role (Phase 1)
  components/                 Layout, Sidebar
  pages/                      One file per route; Dashboard.jsx is the
                               reference implementation for how the rest
                               should be built
supabase/migrations/          Runnable SQL for all 4 phases + RLS
```
