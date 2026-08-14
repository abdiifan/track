import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// Replaces filters.js's hardcoded EXCLUDED_LOCATIONS / EXCLUDED_GROUPS arrays
// and the ad-hoc "50833_ZME" -> "ZME" string parsing scattered across
// mos.js / alloc-script.js / request-analysis.js, per Phase 2 of
// Supabase_Database_Plan.md. Fetched once per session and cached in state,
// same "fetch once, cache client-side" approach the plan calls for.
export function useReferenceData() {
  const [data, setData] = useState({
    excludedLocations: new Set(),
    excludedGroups: new Set(),
    valuationTypes: {},
    stockTypes: {},
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [locs, groups, valTypes, stkTypes] = await Promise.all([
        supabase.from("excluded_storage_locations").select("code"),
        supabase.from("excluded_material_groups").select("group_name"),
        supabase.from("valuation_types").select("code, label"),
        supabase.from("stock_types").select("code, label"),
      ]);

      const firstError =
        locs.error || groups.error || valTypes.error || stkTypes.error;
      if (cancelled) return;

      if (firstError) {
        setData((d) => ({ ...d, loading: false, error: firstError }));
        return;
      }

      setData({
        excludedLocations: new Set((locs.data ?? []).map((r) => r.code)),
        excludedGroups: new Set((groups.data ?? []).map((r) => r.group_name)),
        valuationTypes: Object.fromEntries(
          (valTypes.data ?? []).map((r) => [r.code, r.label])
        ),
        stockTypes: Object.fromEntries(
          (stkTypes.data ?? []).map((r) => [r.code, r.label])
        ),
        loading: false,
        error: null,
      });
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return data;
}

// Pure exclusion-rule functions, unchanged from filters.js — these are
// business logic, not data, so they stay as plain functions and just take
// the fetched reference data as an argument instead of reading a global.
export function isMedicalCode(code) {
  if (!code) return false;
  const c = String(code).trim();
  return /^[1234]/.test(c);
}

export function isNonMedicalCode(code) {
  if (!code) return true;
  const c = String(code).trim().toUpperCase();
  if (!c) return true;
  if (c.startsWith("NT")) return true;
  return !isMedicalCode(c);
}

export function isNonMedicalGroup(groupName, excludedGroups) {
  if (!groupName) return false;
  return excludedGroups.has(String(groupName).trim());
}

export function isExcludedStorageLocation(storageLoc, excludedLocations) {
  if (!storageLoc) return false;
  return excludedLocations.has(String(storageLoc).trim());
}
