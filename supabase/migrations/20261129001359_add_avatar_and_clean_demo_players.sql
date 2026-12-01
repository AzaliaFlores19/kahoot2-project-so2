/*
# Add avatar column to players and remove fake demo players

1. Purpose
- Add an `avatar` text column to `players` so each student can pick a visual
  emoji avatar when joining. Stored as a single emoji string.
- Remove the three fake demo players from the DEMO24 room. They never answer,
  which prevented the host's auto-reveal (it waits for answeredCount >=
  playerCount) and made the demo feel stuck until the timer ran out.

2. Schema changes
- `players.avatar` text, nullable, default null. No type change to existing
  columns, no data loss.

3. Security
- The existing INSERT policy allows anon to insert players; avatar is just
  another writable column. No policy changes needed.
- Grant UPDATE on avatar is already covered by the existing table-level grants
  (students don't update their own row — avatar is set at insert time).
*/

ALTER TABLE players ADD COLUMN IF NOT EXISTS avatar text;

DELETE FROM players WHERE room_id = (
  SELECT id FROM rooms WHERE code = 'DEMO24'
) AND nickname IN ('LunaVeloz', 'TigreQuiz', 'CometaAzul');