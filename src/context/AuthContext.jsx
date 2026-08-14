import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// Mirrors old auth.js, but roles now come from the constrained set added in
// Supabase_Database_Plan.md Phase 1 (profiles_role_check) instead of a free
// -text string checked only against "admin".
export const ROLES = ["admin", "data_manager", "viewer", "auditor"];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined = loading
  const [profile, setProfile] = useState(null); // { id, email, role }
  const [recoveryMode, setRecoveryMode] = useState(false);

  useEffect(() => {
    // Register the listener immediately, same reasoning as old auth.js:
    // PASSWORD_RECOVERY can fire before we've finished the initial
    // getSession() round-trip, so we can't only handle it after that.
    const { data: sub } = supabase.auth.onAuthStateChange((event, sess) => {
      if (event === "SIGNED_OUT") {
        setSession(null);
        setProfile(null);
      }
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryMode(true);
      }
      if (sess) setSession(sess);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session ?? null);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setProfile(null);
      return;
    }
    let cancelled = false;
    supabase
      .from("profiles")
      .select("id, email, role")
      .eq("id", session.user.id)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          console.error("Failed to load profile:", error);
          return;
        }
        setProfile(data);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const value = {
    session,
    profile,
    loading: session === undefined,
    isAdmin: profile?.role === "admin",
    canUpload: profile?.role === "admin" || profile?.role === "data_manager",
    canExport: profile?.role === "admin" || profile?.role === "auditor",
    recoveryMode,
    signIn: (email, password) =>
      supabase.auth.signInWithPassword({ email, password }),
    signOut: () => supabase.auth.signOut(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
