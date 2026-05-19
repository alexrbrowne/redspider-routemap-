import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { RouteForm } from "../RouteForm";
import type { Route, WallReset } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewRoutePage() {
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
  if (!reset) redirect("/setter");

  const { data: existing } = (await supabase
    .from("route")
    .select("number")
    .eq("reset_id", reset!.id)
    .order("number", { ascending: false })
    .limit(1)) as unknown as { data: Pick<Route, "number">[] | null };

  const nextNumber = (existing?.[0]?.number ?? 0) + 1;

  return (
    <main>
      <h1 className="text-xl font-semibold mb-4">Add route</h1>
      <RouteForm resetId={reset!.id} defaultNumber={nextNumber} />
    </main>
  );
}
