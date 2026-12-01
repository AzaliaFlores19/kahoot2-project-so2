/*
# Enable Supabase Realtime for game tables

1. Purpose
Live gameplay depends on realtime broadcasts: students must instantly see when
the teacher starts the game or moves to the next question, and the teacher must
see new players and answers as they arrive.

2. Changes
- Adds `rooms`, `players` and `answers` to the `supabase_realtime` publication
  so postgres_changes events flow to subscribed clients.
- Idempotent: checks the publication's existing tables before adding each one.

3. Security
- Realtime respects RLS: our SELECT policies already allow anon/authenticated
  to read rooms, players and answers, so subscribers only receive rows they are
  allowed to see. Scores and correctness are computed server-side.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'rooms' AND schemaname = 'public'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'players' AND schemaname = 'public'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE players;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'answers' AND schemaname = 'public'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE answers;
  END IF;
END $$;