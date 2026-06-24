import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { RouteForm } from "../RouteForm";
import type { Route } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditRoutePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: me } = await supabase.from("profile").select("role").eq("id", user.id).single();
  if (me?.role !== "setter") redirect("/");

  const { data: route } = await supabase.from("route").select("*").eq("id", id).maybeSingle<Route>();
  if (!route) return notFound();

  return (
    <main>
      <h1 className="text-xl font-semibold mb-4">Edit route {route.number}</h1>
      <RouteForm resetId={route.reset_id} existing={route} />
    </main>
  );
}
