import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import {
  useReferenceData,
  isExcludedStorageLocation,
  isNonMedicalGroup,
} from "@/lib/useReferenceData";

// This is the flagship migration: what script.js used to do by re-parsing
// whichever Excel file was last uploaded, in-memory, every session, is now
// a real query against `stock_balances` joined to `materials`
// (Supabase_Database_Plan.md Phase 3), filtered by the Phase 2 reference
// tables instead of the old hardcoded EXCLUDED_LOCATIONS / EXCLUDED_GROUPS
// arrays. This is the pattern the remaining ~14 pages will follow.
export default function Dashboard() {
  const ref = useReferenceData();
  const [rows, setRows] = useState([]);
  const [snapshotDate, setSnapshotDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);

      // Latest snapshot_date available, since uploads append rather than
      // overwrite (Phase 3 note in the plan) — dashboard shows "now",
      // i.e. the most recent upload, by default.
      const { data: latest, error: latestErr } = await supabase
        .from("stock_balances")
        .select("snapshot_date")
        .order("snapshot_date", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (cancelled) return;
      if (latestErr) {
        setError(latestErr);
        setLoading(false);
        return;
      }
      if (!latest) {
        setRows([]);
        setSnapshotDate(null);
        setLoading(false);
        return;
      }

      const { data, error: rowsErr } = await supabase
        .from("stock_balances")
        .select(
          `qty, unit_cost, storage_location, stock_type,
           materials ( material_code, description, material_group, valuation_type )`
        )
        .eq("snapshot_date", latest.snapshot_date);

      if (cancelled) return;
      if (rowsErr) {
        setError(rowsErr);
        setLoading(false);
        return;
      }

      setRows(data ?? []);
      setSnapshotDate(latest.snapshot_date);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleRows = useMemo(() => {
    if (ref.loading) return [];
    return rows.filter((r) => {
      if (isExcludedStorageLocation(r.storage_location, ref.excludedLocations))
        return false;
      if (isNonMedicalGroup(r.materials?.material_group, ref.excludedGroups))
        return false;
      return true;
    });
  }, [rows, ref]);

  const totals = useMemo(() => {
    const byGroup = {};
    let totalQty = 0;
    let totalValue = 0;
    for (const r of visibleRows) {
      const group = r.materials?.material_group ?? "Ungrouped";
      const value = (r.qty ?? 0) * (r.unit_cost ?? 0);
      byGroup[group] = (byGroup[group] ?? 0) + value;
      totalQty += r.qty ?? 0;
      totalValue += value;
    }
    return { byGroup, totalQty, totalValue };
  }, [visibleRows]);

  if (loading || ref.loading) {
    return <div className="text-muted">Loading dashboard…</div>;
  }
  if (error || ref.error) {
    return (
      <div className="text-red">
        Failed to load: {(error || ref.error).message}
      </div>
    );
  }
  if (!snapshotDate) {
    return (
      <div className="text-muted">
        No stock snapshots yet — upload an inventory file to get started.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between pb-4 border-b border-border">
        <h1 className="text-[1.4rem] font-extrabold tracking-tight text-blue">
          Dashboard
        </h1>
        <span className="text-[0.77rem] text-muted">
          Snapshot: {snapshotDate}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Rows in view" value={visibleRows.length.toLocaleString()} color="blue" />
        <StatCard label="Total qty" value={totals.totalQty.toLocaleString()} color="green" />
        <StatCard
          label="Total value"
          color="purple"
          value={totals.totalValue.toLocaleString(undefined, {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
          })}
        />
      </div>

      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-border font-bold text-sm text-text">
          Value by material group
        </div>
        <table className="w-full text-[0.77rem] border-collapse">
          <thead>
            <tr>
              <th className="px-4 py-[0.7rem] text-left bg-surface2 text-muted font-bold text-[0.62rem] uppercase tracking-[0.08em] border-b-2 border-border2">
                Group
              </th>
              <th className="px-4 py-[0.7rem] text-right bg-surface2 text-muted font-bold text-[0.62rem] uppercase tracking-[0.08em] border-b-2 border-border2">
                Value
              </th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(totals.byGroup)
              .sort((a, b) => b[1] - a[1])
              .map(([group, value]) => (
                <tr key={group} className="border-b border-border last:border-0 transition-colors hover:bg-blue/[0.08]">
                  <td className="px-4 py-[0.55rem] text-text">{group}</td>
                  <td className="px-4 py-[0.55rem] text-right font-mono text-blue">
                    {value.toLocaleString(undefined, {
                      style: "currency",
                      currency: "USD",
                      maximumFractionDigits: 0,
                    })}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const KPI_BAR_COLOR = {
  blue: "bg-blue",
  green: "bg-green",
  amber: "bg-amber",
  red: "bg-red",
  purple: "bg-purple",
};

function StatCard({ label, value, color = "blue" }) {
  return (
    <div className="relative overflow-hidden bg-surface border border-border rounded-lg pl-5 pr-4 py-4 transition-all hover:-translate-y-0.5 hover:shadow-kpi-hover">
      <span className={`absolute left-0 top-0 bottom-0 w-1 ${KPI_BAR_COLOR[color]}`} />
      <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-muted mb-2">
        {label}
      </div>
      <div className="font-mono text-xl font-semibold text-text leading-tight">
        {value}
      </div>
    </div>
  );
}
