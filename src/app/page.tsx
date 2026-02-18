import AuthButtons from "@/components/auth-buttons";
import BookmarksClient from "@/components/bookmarks-client";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen p-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold">Smart Bookmark App</h1>

      <div className="mt-6">
        <AuthButtons />
      </div>

      {user ? (
        <BookmarksClient userId={user.id} />
      ) : (
        <p className="mt-6 text-sm text-neutral-600">
          Sign in with Google to add and view your bookmarks.
        </p>
      )}
    </main>
  );
}
