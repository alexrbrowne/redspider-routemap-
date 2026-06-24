import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ColourSwatch } from "@/components/ColourSwatch";
import { ResetControls } from "./ResetControls";
import type { Route, WallReset } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SetterPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: me } = await supabase.from("profile").select("role").eq("id", user.id).single();
  if (me?.role !== "setter") redirect("/");

  const { data: reset } = await supabase
    .from("wall_reset")
    .select("*")
    .is("ended_at", null)
    .maybeSingle<WallReset>();

  const { data: routes } = reset
    ? ((await supabase.from("route").select("*").eq("reset_id", reset.id).order("number")) as unknown as { data: Route[] | null })
    : { data: null };

  return (
    <main>
      <header className="mb-4">
        <h1 className="text-xl font-semibold">Setter console</h1>
        <p className="text-xs text-muted">{reset ? `Current: ${reset.name}` : "No active reset"}</p>
      </header>

      <ResetControls activeReset={reset ?? null} />

      {reset && (
        <>
          <div className="flex items-center justify-between mt-6 mb-3">
            <h2 className="font-medium">Routes ({routes?.length ?? 0})</h2>
            <Link href="/setter/new" className="btn-primary">+ Add route</Link>
          </div>
          <div className="card divide-y divide-edge">
            {(!routes || routes.length === 0) && (
              <div className="p-4 text-muted text-sm">No routes yet.</div>
            )}
            {routes?.map((r) => (
              <Link key={r.id} href={`/setter/${r.id}`} className="p-3 flex items-center justify-between hover:bg-edge/40">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold w-8 text-center">{r.number}</span>
                  <ColourSwatch colour={r.colour} hex={r.hex} />
                  <span className="text-sm">{r.colour}{r.grade ? ` · ${r.grade}` : ""}</span>
                </div>
                <span className="text-xs text-muted">edit →</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
