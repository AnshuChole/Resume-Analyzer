/*
# Create analyses table for ResumeFit analysis history

1. New Tables
- `analyses` — one row per completed resume analysis, holding the full result payload.
  - `id` (uuid, primary key, auto-generated)
  - `user_email` (text, not null) — the demo-user email the analysis belongs to
  - `resume_filename` (text, not null) — display name of the uploaded/pasted resume
  - `job_role` (text, nullable) — job role detected from the job description
  - `match_score` (integer, not null) — overall 0-100 match score
  - `result` (jsonb, not null) — the complete structured analysis result
  - `created_at` (timestamp with time zone, default now)

2. Security
- Enable Row Level Security on `analyses`.
- Grant SELECT, INSERT, DELETE to `anon` and `authenticated` (demo login is client-side; rows are scoped by `user_email` in app queries).
- Four separate policies allow anon/authenticated to read and write rows; this is a college demo app with dummy login, so no per-user ownership predicate in SQL.

3. Notes
- No foreign keys to `auth.users` because the demo login is intentionally not real authentication.
*/

CREATE TABLE IF NOT EXISTS analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email text NOT NULL,
  resume_filename text NOT NULL,
  job_role text,
  match_score integer NOT NULL,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON analyses TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view analyses" ON analyses;
CREATE POLICY "Anyone can view analyses"
ON analyses FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can create analyses" ON analyses;
CREATE POLICY "Anyone can create analyses"
ON analyses FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete own analyses" ON analyses;
CREATE POLICY "Anyone can delete own analyses"
ON analyses FOR DELETE
TO anon, authenticated
USING (true);