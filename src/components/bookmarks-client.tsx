"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type Bookmark = {
  id: string;
  user_id: string;
  title: string;
  url: string;
  created_at: string;
};

export default function BookmarksClient({ userId }: { userId: string }) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [items, setItems] = useState<Bookmark[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [rtStatus, setRtStatus] = useState("CONNECTING");

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("bookmarks")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) setItems(data as Bookmark[]);
    setLoading(false);
  }

  useEffect(() => {
    let channel: any;
    let authSub: any;

    (async () => {
      await load();

      // ✅ Critical for RLS + Realtime: set JWT for realtime connection
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (accessToken) supabase.realtime.setAuth(accessToken);

      channel = supabase
        .channel("bookmarks-realtime")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "bookmarks",
            filter: `user_id=eq.${userId}`,
          },
          async () => {
            await load();
          }
        )
        .subscribe((status) => {
          setRtStatus(status);
        });

      // ✅ Keep realtime auth updated if session refreshes
      authSub = supabase.auth.onAuthStateChange((_event, session) => {
        supabase.realtime.setAuth(session?.access_token ?? "");
      });
    })();

    return () => {
      if (channel) supabase.removeChannel(channel);
      if (authSub?.data?.subscription) authSub.data.subscription.unsubscribe();
    };
  }, [supabase, userId]);

  async function addBookmark() {
    if (!title.trim() || !url.trim()) return;

    const { error } = await supabase.from("bookmarks").insert({
      user_id: userId,
      title: title.trim(),
      url: url.trim(),
    });

    if (!error) {
      setTitle("");
      setUrl("");
    }
  }

  async function deleteBookmark(id: string) {
    await supabase.from("bookmarks").delete().eq("id", id);
  }

  return (
    <section className="mt-8 border rounded-lg p-4">
      <h2 className="text-lg font-semibold">Your bookmarks</h2>
      <p className="mt-1 text-xs text-gray-500">Realtime: {rtStatus}</p>

      <div className="mt-4 grid gap-2">
        <input
          className="border rounded px-3 py-2 text-sm"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="border rounded px-3 py-2 text-sm"
          placeholder="URL (https://...)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button
          onClick={addBookmark}
          className="px-3 py-2 rounded bg-black text-white text-sm"
        >
          Add bookmark
        </button>
      </div>

      <div className="mt-6">
        {loading ? (
          <p className="text-sm text-neutral-600">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-neutral-600">No bookmarks yet.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((b) => (
              <li key={b.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium underline break-words"
                  >
                    {b.title}
                  </a>
                  <p className="text-xs text-neutral-600 break-words">{b.url}</p>
                </div>
                <button
                  onClick={() => deleteBookmark(b.id)}
                  className="text-sm px-3 py-1 rounded border"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
