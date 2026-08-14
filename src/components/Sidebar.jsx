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

export default function Sidebar() {
  const { isAdmin, canUpload, signOut, profile } = useAuth();

  return (
    <aside className="w-64 shrink-0 bg-slate-900 text-slate-100 min-h-screen flex flex-col">
      <div className="px-4 py-5 border-b border-slate-800">
        <div className="font-semibold text-lg">PharmaTrack</div>
        <div className="text-xs text-slate-400 mt-1">
          {profile?.email} · {profile?.role}
        </div>
      </div>

      {canUpload && (
        <div className="px-4 py-3 border-b border-slate-800">
          <NavLink
            to="/upload"
            className="text-sm text-brand hover:underline"
          >
            📤 Upload data
          </NavLink>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto py-2">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="mb-3">
            <div className="px-4 py-1 text-xs uppercase tracking-wide text-slate-500">
              {group.title}
            </div>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block px-4 py-2 text-sm ${
                    isActive
                      ? "bg-brand/20 text-white border-l-2 border-brand"
                      : "text-slate-300 hover:bg-slate-800"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}

        {isAdmin && (
          <div className="mb-3">
            <div className="px-4 py-1 text-xs uppercase tracking-wide text-slate-500">
              Admin
            </div>
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `block px-4 py-2 text-sm ${
                  isActive
                    ? "bg-brand/20 text-white border-l-2 border-brand"
                    : "text-slate-300 hover:bg-slate-800"
                }`
              }
            >
              ⚙️ Exclusion Rules & Roles
            </NavLink>
          </div>
        )}
      </nav>

      <button
        onClick={signOut}
        className="m-4 text-sm text-slate-400 hover:text-white text-left"
      >
        Sign out
      </button>
    </aside>
  );
}
