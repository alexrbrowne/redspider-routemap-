import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ColourSwatch } from "@/components/ColourSwatch";
import { TickButton } from "@/components/TickButton";
import type { Route, Tick } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function RoutePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: route } = await supabase.from("route").select("*").eq("id", id).maybeSingle<Route>();
  if (!route) return notFound();

  const { data: myTick } = await supabase
    .from("tick")
    .select("*")
    .eq("user_id", user.id)
    .eq("route_id", id)
    .maybeSingle<Tick>();

  const { count: sentCount } = await supabase
    .from("tick")
    .select("*", { count: "exact", head: true })
    .eq("route_id", id)
    .eq("status", "sent");

  const photoUrl = route.photo_path
    ? supabase.storage.from("route-photos").getPublicUrl(route.photo_path).data.publicUrl
    : null;

  return (
    <main>
      <Link href="/" className="text-muted text-sm">← All routes</Link>
      <div className="card overflow-hidden mt-3">
        <div className="aspect-square bg-edge relative">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt={`Route ${route.number}`} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-muted">no photo</div>
          )}
          <div className="absolute top-3 left-3 bg-black/70 rounded-md px-3 py-1 text-2xl font-bold">
            {route.number}
          </div>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ColourSwatch colour={route.colour} hex={route.hex} size={22} />
              <span className="font-medium">{route.colour}</span>
            </div>
            {route.grade && <span className="text-sm text-muted">{route.grade}</span>}
          </div>
          {route.notes && <p className="text-sm text-muted whitespace-pre-wrap">{route.notes}</p>}
          <TickButton routeId={route.id} initialStatus={myTick?.status ?? null} userId={user.id} />
          <p className="text-xs text-muted text-center">{sentCount ?? 0} climber{sentCount === 1 ? "" : "s"} sent this</p>
        </div>
      </div>
    </main>
  );
}
