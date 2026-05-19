"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { HOLD_COLOURS, type Route } from "@/lib/types";

export function RouteForm({
  resetId,
  defaultNumber,
  existing,
}: {
  resetId: string;
  defaultNumber?: number;
  existing?: Route;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [number, setNumber] = useState<number>(existing?.number ?? defaultNumber ?? 1);
  const [colourIdx, setColourIdx] = useState<number>(() => {
    if (!existing) return 0;
    const i = HOLD_COLOURS.findIndex((c) => c.name.toLowerCase() === existing.colour.toLowerCase());
    return i >= 0 ? i : 0;
  });
  const [grade, setGrade] = useState(existing?.grade ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const colour = HOLD_COLOURS[colourIdx];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      let photo_path = existing?.photo_path ?? null;
      if (file) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${resetId}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("route-photos").upload(path, file, {
          contentType: file.type,
          upsert: false,
        });
        if (upErr) {
          setError(upErr.message);
          return;
        }
        photo_path = path;
      }

      const payload = {
        reset_id: resetId,
        number,
        colour: colour.name,
        hex: colour.hex,
        grade: grade.trim() || null,
        notes: notes.trim() || null,
        photo_path,
      };

      const { error: dbErr } = existing
        ? await supabase.from("route").update(payload).eq("id", existing.id)
        : await supabase.from("route").insert(payload);
      if (dbErr) {
        setError(dbErr.message);
        return;
      }
      router.push("/setter");
      router.refresh();
    });
  }

  async function remove() {
    if (!existing) return;
    if (!confirm(`Delete route ${existing.number}? This removes everyone's ticks for it.`)) return;
    start(async () => {
      const { error } = await supabase.from("route").delete().eq("id", existing.id);
      if (error) setError(error.message);
      else {
        router.push("/setter");
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">Number</label>
        <input
          type="number"
          required
          min={1}
          className="input"
          value={number}
          onChange={(e) => setNumber(parseInt(e.target.value, 10))}
        />
      </div>

      <div>
        <label className="label">Hold colour</label>
        <div className="grid grid-cols-6 gap-2">
          {HOLD_COLOURS.map((c, i) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setColourIdx(i)}
              aria-label={c.name}
              className={`aspect-square rounded-lg border-2 ${
                i === colourIdx ? "border-accent" : "border-edge"
              }`}
              style={{ background: c.hex }}
            />
          ))}
        </div>
        <p className="text-xs text-muted mt-2">{colour.name}</p>
      </div>

      <div>
        <label className="label">Grade (optional)</label>
        <input className="input" value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="V3, 6a+, font 6B…" />
      </div>

      <div>
        <label className="label">Notes (optional)</label>
        <textarea className="input min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Slab on the left, sit start…" />
      </div>

      <div>
        <label className="label">Photo {existing?.photo_path && "(replaces existing)"}</label>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="input"
        />
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="flex gap-2">
        {existing && (
          <button type="button" onClick={remove} disabled={pending} className="btn-ghost text-red-400">
            Delete
          </button>
        )}
        <button disabled={pending} className="btn-primary flex-1">
          {pending ? "Saving…" : existing ? "Save changes" : "Add route"}
        </button>
      </div>
    </form>
  );
}
