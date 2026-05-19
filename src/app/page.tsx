import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { RouteCard } from "@/components/RouteCard";
import type { Route, Tick, WallReset } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: reset } = await supabase
    .from("wall_reset")
    .select("*")
    .is("ended_at", null)
    .maybeSingle<WallReset>();

  if (!reset) {
    return (
      <main className="mt-10 text-center">
        <h1 className="text-xl font-semibold mb-2">No active wall reset</h1>
        <p className="text-muted mb-4">A setter needs to start one.</p>
        <Link href="/setter" className="btn-primary">Go to setter console</Link>
      </main>
    );
  }

  const [{ data: routes }, { data: ticks }] = await Promise.all([
    supabase.from("route").select("*").eq("reset_id", reset.id).order("number") as unknown as Promise<{ data: Route[] | null }>,
    supabase.from("tick").select("*").eq("user_id", user.id) as unknown as Promise<{ data: Tick[] | null }>,
  ]);

  const tickByRoute = new Map((ticks ?? []).map((t) => [t.route_id, t.status] as const));
  const photoUrlFor = (path: string | null) =>
    path ? supabase.storage.from("route-photos").getPublicUrl(path).data.publicUrl : null;

  const sent = (ticks ?? []).filter((t) => t.status === "sent").length;

  return (
    <main>
      <header className="flex items-baseline justify-between mb-4">
        <div>
          <h1 className="text-xl font-semibold">{reset.name}</h1>
          <p className="text-xs text-muted">
            {(routes ?? []).length} routes · {sent} sent
          </p>
        </div>
      </header>
      {!routes || routes.length === 0 ? (
        <p className="text-muted">No routes yet. A setter needs to add some.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {routes.map((r) => (
            <RouteCard key={r.id} route={r} status={tickByRoute.get(r.id) ?? null} photoUrl={photoUrlFor(r.photo_path)} />
          ))}
        </div>
      )}
    </main>
  );
}
