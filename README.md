# Red Spider Routemap

A mobile PWA for tracking the competition wall at Red Spider Fareham. Setters tag each route (number, colour, grade, photo) after a reset; climbers tick attempts and sends. Each wall reset is archived so ticking history is preserved.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS
- Supabase: Postgres, Auth (magic link), Storage, Row-Level Security
- Deploys cleanly to Vercel

## Setup

1. **Create a Supabase project** at https://supabase.com.
2. Open the SQL editor and paste the contents of `supabase/migrations/0001_initial.sql`. This creates tables, RLS policies, the `route-photos` storage bucket, and a trigger that creates a profile on signup.
3. Copy `.env.local.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Supabase → Project Settings → API.
4. Install and run:

   ```
   npm install
   npm run dev
   ```

5. Sign in with your email. Once your profile exists, promote yourself to setter in the Supabase SQL editor:

   ```sql
   update public.profile set role = 'setter' where display_name = 'your-name';
   ```

6. Open `/setter`, start a wall reset, then add routes.

## Roles

- **Climber**: views routes, ticks attempts/sends, sees leaderboard.
- **Setter**: everything above + start/end resets, add/edit/delete routes, upload photos.

## Data model

- `wall_reset` — one active at a time (`ended_at is null`). Starting a new one archives the old.
- `route` — number, colour, hex, grade, notes, photo_path, scoped to a `wall_reset`.
- `tick` — per user per route, status `attempted` | `sent`. Unique on `(user_id, route_id)`.

## Leaderboard

Points = sum of route numbers sent in the current reset (so route 30 is worth ten times route 3). Tiebreak on highest route sent.

## PWA

`public/manifest.json` makes the app installable from mobile Safari/Chrome. Replace `public/icon-192.png` and `public/icon-512.png` with your own art before launch.
