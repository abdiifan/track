import { NavLink } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

// Nav structure mirrors the nav-group / page sections in old index.html
// (data-source-group, page-group-inventory-ops, page-group-quality-risk,
// page-group-analytics, page-group-quick-lookup). Grouped the same way so
// the migration doesn't reshuffle how people already navigate the app.
const NAV_GROUPS = [
  {
    title: "Inventory Ops",
    items: [
      { to: "/dashboard", label: "Dashboard" },
      { to: "/pending-dispatch", label: "Pending Dispatch" },
      { to: "/transit", label: "Stock in Transit" },
    ],
  },
  {
    title: "Quality & Risk",
    items: [
      { to: "/expiry", label: "Expiry Watchlist" },
      { to: "/qc", label: "Quality Inspection" },
      { to: "/expiry-risk", label: "Expiry Risk" },
      { to: "/stockout-risk", label: "Stockout Risk" },
    ],
  },
  {
    title: "Analytics",
    items: [
      { to: "/branch", label: "Branch Comparison" },
      { to: "/concentration", label: "Concentration" },
      { to: "/national-table", label: "National Table" },
      { to: "/request-analysis", label: "Request Analysis" },
    ],
  },
];

function navClass({ isActive }) {
  return [
    "flex items-center gap-2 px-4 py-[0.46rem] mx-2 mb-0.5 rounded-md text-[0.8rem] font-medium transition-colors",
    isActive
      ? "bg-blue/[0.14] text-blue font-bold border-l-2 border-blue pl-[calc(1rem-2px)]"
      : "text-muted hover:bg-surface2 hover:text-text",
  ].join(" ");
}

export default function Sidebar() {
  const { isAdmin, canUpload, signOut, profile } = useAuth();

  return (
    <aside className="w-64 shrink-0 min-h-screen flex flex-col bg-surface border-r border-border">
      {/* Gradient accent stripe, same as the old sidebar's ::before */}
      <div className="h-[3px] w-full shrink-0" style={{ background: "var(--sidebar-stripe)" }} />

      <div className="flex items-center gap-3 px-4 pt-5 pb-4 border-b border-border">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface2 border border-border2 text-lg">
          💊
        </div>
        <div>
          <div className="text-[1rem] font-extrabold tracking-tight text-blue leading-tight">
            PharmaTrack
          </div>
          <div className="text-[0.56rem] font-semibold uppercase tracking-[0.13em] text-dim mt-0.5">
            {profile?.role ?? "Inventory Visibility"}
          </div>
        </div>
      </div>

      <div className="px-4 py-2 text-[0.7rem] text-muted border-b border-border truncate">
        {profile?.email}
      </div>

      {canUpload && (
        <div className="px-4 py-3 border-b border-border">
          <NavLink
            to="/upload"
            className="text-sm font-medium text-blue hover:underline"
          >
            📤 Upload data
          </NavLink>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto py-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="mb-3">
            <div className="px-4 py-1 mb-1 text-[0.55rem] font-bold uppercase tracking-[0.15em] text-dim">
              {group.title}
            </div>
            {group.items.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}

        {isAdmin && (
          <div className="mb-3">
            <div className="px-4 py-1 mb-1 text-[0.55rem] font-bold uppercase tracking-[0.15em] text-dim">
              Admin
            </div>
            <NavLink to="/settings" className={navClass}>
              ⚙️ Exclusion Rules & Roles
            </NavLink>
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-border">
        <button
          onClick={signOut}
          className="w-full flex items-center justify-center gap-2 rounded-md border-[1.5px] border-red px-3 py-2 text-[0.78rem] font-semibold text-red transition-colors hover:bg-red hover:text-white"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
