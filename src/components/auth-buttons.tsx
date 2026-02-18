"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AuthButtons() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1) Load current session on mount
    (async () => {
      const { data } = await supabase.auth.getSession();
      setEmail(data.session?.user?.email ?? null);
      setLoading(false);
    })();

    // 2) Keep UI in sync when auth changes
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  const signIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setEmail(null);
    window.location.reload();
  };

  if (loading) {
    return <p className="text-sm text-neutral-600">Loading…</p>;
  }

  if (!email) {
    return (
      <button
        onClick={signIn}
        className="px-4 py-2 rounded bg-black text-white text-sm"
      >
        Sign in with Google
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-neutral-700">
        Signed in as <b>{email}</b>
      </span>
      <button
        onClick={signOut}
        className="px-4 py-2 rounded border text-sm"
      >
        Sign out
      </button>
    </div>
  );
}
