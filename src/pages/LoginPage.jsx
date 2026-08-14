import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

// Replaces the injected #auth-overlay landing/login markup that auth.js
// used to build by hand. Feature list content preserved from AUTH_FEATURES
// in old auth.js so the "what is this app" pitch on the landing view isn't
// lost in the rebuild.
const FEATURES = [
  { icon: "📊", title: "Dashboard Overview", desc: "Aggregated inventory metrics across every plant and material group, updated the moment new data lands." },
  { icon: "🚚", title: "Stock in Transit", desc: "See exactly what's moving between plants and how long it's been on the road." },
  { icon: "⏰", title: "Expiry Watchlist", desc: "Catch batches heading toward expiry early enough to actually do something about it." },
  { icon: "🔬", title: "Quality Inspection", desc: "Track material held in QC so nothing sits in limbo without anyone noticing." },
];

export default function LoginPage() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error } = await signIn(email, password);
    setSubmitting(false);
    if (error) setError(error.message);
  }

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-center gap-6 bg-slate-900 text-white p-12">
        <h1 className="text-3xl font-bold">PharmaTrack</h1>
        <p className="text-slate-300">
          Pharmaceutical inventory visibility, from upload to expiry.
        </p>
        <div className="grid gap-4 mt-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex gap-3">
              <span className="text-2xl">{f.icon}</span>
              <div>
                <div className="font-semibold">{f.title}</div>
                <div className="text-sm text-slate-400">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
          <h2 className="text-xl font-semibold">Sign in</h2>
          {error && (
            <div className="text-sm text-danger bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand text-white rounded px-3 py-2 font-medium disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
