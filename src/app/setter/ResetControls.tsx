"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { WallReset } from "@/lib/types";

export function ResetControls({ activeReset }: { activeReset: WallReset | null }) {
  const [name, setName] = useState(suggestName());
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  function startNew() {
    start(async () => {
      if (activeReset) {
        await supabase.from("wall_reset").update({ ended_at: new Date().toISOString() }).eq("id", activeReset.id);
      }
      await supabase.from("wall_reset").insert({ name: name.trim() || suggestName() });
      router.refresh();
      setConfirming(false);
    });
  }

  if (!activeReset) {
    return (
      <div className="card p-4 space-y-3">
        <label className="label">New reset name</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        <button disabled={pending} onClick={startNew} className="btn-primary w-full">
          {pending ? "Starting…" : "Start reset"}
        </button>
      </div>
    );
  }

  return (
    <div className="card p-4 space-y-3">
      {!confirming ? (
        <button onClick={() => setConfirming(true)} className="btn-ghost w-full">
          End current reset & start a new one
        </button>
      ) : (
        <>
          <p className="text-sm text-muted">
            This archives <span className="text-ink">{activeReset.name}</span> and its routes. Ticks stay in history.
          </p>
          <label className="label">New reset name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="flex gap-2">
            <button onClick={() => setConfirming(false)} className="btn-ghost flex-1">Cancel</button>
            <button disabled={pending} onClick={startNew} className="btn-primary flex-1">
              {pending ? "…" : "Confirm"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function suggestName() {
  const d = new Date();
  return `Reset ${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`;
}
