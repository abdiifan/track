import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Layout from "@/components/Layout";
import LoginPage from "@/pages/LoginPage";
import Dashboard from "@/pages/Dashboard";
import ComingSoon from "@/pages/ComingSoon";

// Old auth.js showed a full-page overlay to signed-out visitors and kept
// the sidebar/app hidden behind it. Same behavior here, just as a route
// guard instead of DOM show/hide.
function RequireAuth({ children }) {
  const { session, loading } = useAuth();
  if (loading) return <div className="p-8 text-slate-500">Loading…</div>;
  if (!session) return <Navigate to="/login" replace />;
  return children;
}

// Old-file mapping kept explicit here so it's obvious what each route still
// needs to absorb from the vanilla-JS version.
const COMING_SOON_ROUTES = [
  { path: "/pending-dispatch", title: "Pending Dispatch", oldFile: "pending-dispatch.js" },
  { path: "/transit", title: "Stock in Transit", oldFile: "script.js" },
  { path: "/expiry", title: "Expiry Watchlist", oldFile: "script.js" },
  { path: "/qc", title: "Quality Inspection", oldFile: "script.js" },
  { path: "/expiry-risk", title: "Expiry Risk", oldFile: "expiry-risk.js" },
  { path: "/stockout-risk", title: "Stockout Risk", oldFile: "stockout-risk.js" },
  { path: "/branch", title: "Branch Comparison", oldFile: "script.js" },
  { path: "/concentration", title: "Concentration", oldFile: "script.js" },
  { path: "/national-table", title: "National Table", oldFile: "national-table.js" },
  { path: "/request-analysis", title: "Request Analysis", oldFile: "request-analysis.js" },
  { path: "/upload", title: "Upload Data", oldFile: "storage-sync.js" },
  { path: "/settings", title: "Exclusion Rules & Roles", oldFile: "settings-menu.js / filters.js" },
];

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <RequireAuth>
                <Layout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            {COMING_SOON_ROUTES.map((r) => (
              <Route
                key={r.path}
                path={r.path.slice(1)}
                element={<ComingSoon title={r.title} oldFile={r.oldFile} />}
              />
            ))}
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
