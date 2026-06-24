"use client";
import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import type { TickStatus } from "@/lib/types";

export function TickButton({
  routeId,
  initialStatus,
  userId,
}: {
  routeId: string;
  initialStatus: TickStatus | null;
  userId: string;
}) {
  const [status, setStatus] = useState<TickStatus | null>(initialStatus);
  const [pending, start] = useTransition();
  const supabase = createClient();

  function set(next: TickStatus | null) {
    start(async () => {
      const prev = status;
      setStatus(next);
      if (next === null) {
        const { error } = await supabase.from("tick").delete().eq("user_id", userId).eq("route_id", routeId);
        if (error) setStatus(prev);
      } else {
        const { error } = await supabase
          .from("tick")
          .upsert({ user_id: userId, route_id: routeId, status: next }, { onConflict: "user_id,route_id" });
        if (error) setStatus(prev);
      }
    });
  }

  const btn = (label: string, value: TickStatus | null, active: boolean) => (
    <button
      onClick={() => set(active ? null : value)}
      disabled={pending}
      className={`flex-1 py-2 rounded-lg text-sm font-medium border transition ${
        active
          ? value === "sent"
            ? "bg-green-600 border-green-500 text-white"
            : "bg-yellow-600 border-yellow-500 text-white"
          : "bg-panel border-edge text-ink hover:bg-edge"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex gap-2">
      {btn("Attempted", "attempted", status === "attempted")}
      {btn("Sent", "sent", status === "sent")}
    </div>
  );
}
