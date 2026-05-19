import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export async function Nav() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: me } = await supabase.from("profile").select("role").eq("id", user.id).single();
  const isSetter = me?.role === "setter";

  const items = [
    { href: "/", label: "Routes" },
    { href: "/leaderboard", label: "Board" },
    { href: "/profile", label: "Me" },
    ...(isSetter ? [{ href: "/setter", label: "Setter" }] : []),
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 border-t border-edge bg-panel/95 backdrop-blur">
      <div className="mx-auto max-w-2xl grid grid-cols-4 text-center">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className="py-3 text-sm text-muted hover:text-ink"
          >
            {it.label}
          </Link>
        ))}
        {!isSetter && <span className="py-3" />}
      </div>
    </nav>
  );
}
