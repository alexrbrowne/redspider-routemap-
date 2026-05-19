"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const supabase = createClient();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${location.origin}/auth/callback`,
        data: name ? { display_name: name } : undefined,
      },
    });
    setPending(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <main className="mt-10">
      <h1 className="text-2xl font-semibold mb-2">Red Spider Routemap</h1>
      <p className="text-muted mb-6">Track the comp wall. Sign in with a magic link.</p>
      {sent ? (
        <div className="card p-4">Check <span className="text-ink font-medium">{email}</span> for a sign-in link.</div>
      ) : (
        <form onSubmit={submit} className="card p-4 space-y-4">
          <div>
            <label className="label">Display name (first time only)</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Climber name" />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button disabled={pending} className="btn-primary w-full">
            {pending ? "Sending…" : "Send magic link"}
          </button>
        </form>
      )}
    </main>
  );
}
