import { createClient } from "@/lib/supabase/server";
import type { Profile, Route, Tick, WallReset } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const supabase = await createClient();
  const { data: reset } = await supabase
    .from("wall_reset")
    .select("*")
    .is("ended_at", null)
    .maybeSingle<WallReset>();

  if (!reset) {
    return (
      <main className="mt-10 text-center">
        <h1 className="text-xl font-semibold">No active wall reset</h1>
      </main>
    );
  }

  const [{ data: routes }, { data: ticks }, { data: profiles }] = await Promise.all([
    supabase.from("route").select("*").eq("reset_id", reset.id) as unknown as Promise<{ data: Route[] | null }>,
    supabase.from("tick").select("*").eq("status", "sent") as unknown as Promise<{ data: Tick[] | null }>,
    supabase.from("profile").select("*") as unknown as Promise<{ data: Profile[] | null }>,
  ]);

  const routeMap = new Map((routes ?? []).map((r) => [r.id, r] as const));
  type Row = { profile: Profile; sends: number; points: number; top: number };
  const byUser = new Map<string, Row>();
  for (const t of ticks ?? []) {
    const r = routeMap.get(t.route_id);
    if (!r) continue;
    const p = (profiles ?? []).find((p) => p.id === t.user_id);
    if (!p) continue;
    const row = byUser.get(p.id) ?? { profile: p, sends: 0, points: 0, top: 0 };
    row.sends += 1;
    row.points += r.number;
    row.top = Math.max(row.top, r.number);
    byUser.set(p.id, row);
  }
  const rows = [...byUser.values()].sort((a, b) => b.points - a.points || b.top - a.top);

  return (
    <main>
      <header className="mb-4">
        <h1 className="text-xl font-semibold">Leaderboard</h1>
        <p className="text-xs text-muted">{reset.name} · points = sum of route numbers sent</p>
      </header>
      <div className="card divide-y divide-edge">
        {rows.length === 0 && <div className="p-4 text-muted text-sm">No sends yet.</div>}
        {rows.map((row, i) => (
          <div key={row.profile.id} className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-6 text-center text-muted">{i + 1}</span>
              <span className="font-medium">{row.profile.display_name}</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-muted">{row.sends} sends</span>
              <span className="text-muted">top {row.top}</span>
              <span className="font-bold w-12 text-right">{row.points}</span>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
