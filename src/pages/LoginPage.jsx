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
    <div className="min-h-screen grid md:grid-cols-2 bg-bg text-text">
      <div className="hidden md:flex flex-col justify-center gap-6 p-12 border-r border-border">
        <div>
          <h1
            className="text-4xl font-extrabold tracking-tight leading-tight bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(135deg, var(--text) 30%, var(--blue) 80%, var(--purple))",
            }}
          >
            PharmaTrack
          </h1>
          <p className="text-muted mt-3 max-w-sm leading-relaxed">
            Pharmaceutical inventory visibility, from upload to expiry.
          </p>
        </div>
        <div className="grid gap-3 mt-2">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="flex gap-3 rounded-md border border-border2 bg-surface px-4 py-3 transition-colors hover:border-blue"
            >
              <span className="text-2xl leading-none">{f.icon}</span>
              <div>
                <div className="font-semibold text-text text-sm">{f.title}</div>
                <div className="text-xs text-muted mt-0.5 leading-relaxed">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center p-8">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm space-y-4 bg-surface border border-border rounded-lg p-7"
        >
          <h2 className="text-xl font-bold text-text">Sign in</h2>
          {error && (
            <div className="text-sm text-red bg-red/10 border border-red/30 rounded-md px-3 py-2">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm mb-1 text-muted font-medium">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-surface2 border border-border2 rounded-md px-3 py-2 text-text outline-none transition-colors focus:border-blue"
            />
          </div>
          <div>
            <label className="block text-sm mb-1 text-muted font-medium">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-surface2 border border-border2 rounded-md px-3 py-2 text-text outline-none transition-colors focus:border-blue"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue text-white rounded-md px-3 py-2 font-bold tracking-wide transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
