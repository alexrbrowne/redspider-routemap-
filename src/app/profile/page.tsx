import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ColourSwatch } from "@/components/ColourSwatch";
import { SignOutButton } from "./SignOutButton";
import type { Profile, Route, Tick, WallReset } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: me } = await supabase.from("profile").select("*").eq("id", user.id).single<Profile>();

  const { data: ticks } = await supabase
    .from("tick")
    .select("*, route:route(*, reset:wall_reset(*))")
    .eq("user_id", user.id)
    .order("ticked_at", { ascending: false });

  type Row = Tick & { route: Route & { reset: WallReset } };
  const rows = (ticks as Row[] | null) ?? [];
  const sent = rows.filter((r) => r.status === "sent").length;
  const attempted = rows.filter((r) => r.status === "attempted").length;

  return (
    <main>
      <header className="flex items-baseline justify-between mb-4">
        <div>
          <h1 className="text-xl font-semibold">{me?.display_name}</h1>
          <p className="text-xs text-muted">
            {me?.role} · {sent} sent · {attempted} attempted (all time)
          </p>
        </div>
        <SignOutButton />
      </header>

      <div className="card divide-y divide-edge">
        {rows.length === 0 && <div className="p-4 text-muted text-sm">No ticks yet.</div>}
        {rows.map((r) => (
          <Link key={r.id} href={`/route/${r.route.id}`} className="p-3 flex items-center justify-between hover:bg-edge/40">
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold w-8 text-center">{r.route.number}</span>
              <ColourSwatch colour={r.route.colour} hex={r.route.hex} />
              <div>
                <div className="text-sm">{r.route.colour}{r.route.grade ? ` · ${r.route.grade}` : ""}</div>
                <div className="text-xs text-muted">{r.route.reset.name}</div>
              </div>
            </div>
            <span className={`text-xs ${r.status === "sent" ? "text-green-400" : "text-yellow-400"}`}>
              {r.status}
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
